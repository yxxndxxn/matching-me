// 매칭 게시글 관련 데이터베이스 쿼리 함수

import type { PostgrestError } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, MatchingPostInsert, MatchingPostRow } from "@/types/database";
import type { ProfileRow } from "@/types/database";
import {
  dormitoryValues,
  genderValues,
  grades,
  majorCategoryValues,
} from "@/lib/domain/options";

type Client = SupabaseClient<Database>;

/** UI에서 온 느슨한 필터 값을 도메인 값 목록으로 검증·좁히기 ("all"·잘못된 값 → undefined) */
function asOneOf<T extends string>(
  value: string | undefined,
  allowed: readonly T[]
): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined;
}

export interface FeedFilters {
  dormitory?: string;
  gender?: string;
  major_category?: string;
  grade?: string;
  smoking?: string;
}

export interface FeedItem {
  post: MatchingPostRow;
  profile: ProfileRow;
}

export interface GetMatchingPostsOptions {
  filters?: FeedFilters;
  /** 대시보드 피드에서 제외할 사용자 ID (본인 제외용) */
  excludeUserId?: string;
  /** 페이지 번호 (1-based) */
  page?: number;
  /** 페이지당 항목 수 */
  pageSize?: number;
}

const DEFAULT_PAGE_SIZE = 12;

type GetMatchingPostsResult = {
  data: FeedItem[];
  totalCount: number;
  error: PostgrestError | null;
};

/** FK 관계 미인식(PGRST200) — profiles FK 마이그레이션이 아직 적용되지 않은 DB */
function isMissingRelationshipError(error: PostgrestError): boolean {
  return (
    error.code === "PGRST200" ||
    /could not find a relationship/i.test(error.message ?? "")
  );
}

/**
 * 피드 목록 조회 - 소속관 격리 (RLS: 동일 dormitory & is_active = true만 조회)
 *
 * 기본 경로: matching_posts ⋈ profiles embed 조인으로 필터·카운트·페이지네이션을
 * 전부 DB에서 수행 (페이지당 pageSize행만 전송).
 * 폴백 경로: user_id→profiles FK 마이그레이션
 * (docs/database/migrations/20260719_120000_matching_posts_profiles_fk_v1.sql)이
 * 미적용인 DB에서는 기존 방식(전량 조회 후 메모리 필터)으로 자동 전환.
 */
export async function getMatchingPosts(
  supabase: Client,
  options?: GetMatchingPostsOptions
): Promise<GetMatchingPostsResult> {
  const { filters, excludeUserId, page = 1, pageSize = DEFAULT_PAGE_SIZE } = options ?? {};

  let query = supabase
    .from("matching_posts")
    .select("*, profiles!inner(*)", { count: "exact" })
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (excludeUserId) query = query.neq("user_id", excludeUserId);

  const dormitory = asOneOf(filters?.dormitory, dormitoryValues);
  const gender = asOneOf(filters?.gender, genderValues);
  const majorCategory = asOneOf(filters?.major_category, majorCategoryValues);
  const grade = asOneOf(filters?.grade, grades);
  if (dormitory) query = query.eq("profiles.dormitory", dormitory);
  if (gender) query = query.eq("profiles.gender", gender);
  if (majorCategory) query = query.eq("profiles.major_category", majorCategory);
  if (grade) query = query.eq("profiles.grade", grade);
  if (filters?.smoking && filters.smoking !== "all")
    query = query.eq("profiles.smoking", filters.smoking === "smoker");

  const start = (page - 1) * pageSize;
  const { data, error, count } = await query.range(start, start + pageSize - 1);

  if (error) {
    if (isMissingRelationshipError(error)) {
      return getMatchingPostsLegacy(supabase, { filters, excludeUserId, page, pageSize });
    }
    return { data: [], totalCount: 0, error };
  }

  const items: FeedItem[] = (data ?? []).map(({ profiles: profile, ...post }) => ({
    post,
    profile,
  }));
  return { data: items, totalCount: count ?? 0, error: null };
}

/**
 * 레거시 경로: 전량 조회 후 메모리에서 조인·필터·페이지네이션.
 * FK 마이그레이션이 적용되면 호출되지 않는다. (적용 확인 후 삭제 예정)
 */
async function getMatchingPostsLegacy(
  supabase: Client,
  { filters, excludeUserId, page = 1, pageSize = DEFAULT_PAGE_SIZE }: GetMatchingPostsOptions
): Promise<GetMatchingPostsResult> {
  const { data: posts, error: postsError } = await supabase
    .from("matching_posts")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (postsError || !posts || posts.length === 0) {
    return { data: [], totalCount: 0, error: postsError ?? null };
  }

  let postList: MatchingPostRow[] = posts;
  if (excludeUserId) {
    postList = postList.filter((p) => p.user_id !== excludeUserId);
  }
  if (postList.length === 0) {
    return { data: [], totalCount: 0, error: null };
  }

  const userIds = [...new Set(postList.map((p) => p.user_id))];
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("*")
    .in("id", userIds);

  if (profilesError) return { data: [], totalCount: 0, error: profilesError };
  const profileMap = new Map<string, ProfileRow>();
  (profiles ?? []).forEach((p) => profileMap.set(p.id, p));

  let items: FeedItem[] = postList
    .map((post) => {
      const profile = profileMap.get(post.user_id);
      return profile ? { post, profile } : null;
    })
    .filter((x): x is FeedItem => x != null);

  if (filters) {
    if (filters.dormitory && filters.dormitory !== "all")
      items = items.filter((i) => i.profile.dormitory === filters.dormitory);
    if (filters.gender && filters.gender !== "all")
      items = items.filter((i) => i.profile.gender === filters.gender);
    if (filters.major_category && filters.major_category !== "all")
      items = items.filter((i) => i.profile.major_category === filters.major_category);
    if (filters.grade && filters.grade !== "all")
      items = items.filter((i) => i.profile.grade === filters.grade);
    if (filters.smoking && filters.smoking !== "all")
      items = items.filter((i) =>
        filters.smoking === "smoker" ? i.profile.smoking : !i.profile.smoking
      );
  }

  const totalCount = items.length;
  const startIdx = (page - 1) * pageSize;
  return { data: items.slice(startIdx, startIdx + pageSize), totalCount, error: null };
}

/**
 * 매칭 게시글 1건 생성 (Phase 2.3) - 온보딩 완료 시
 * RLS: 본인만 INSERT
 */
export async function createMatchingPost(
  supabase: Client,
  data: MatchingPostInsert
): Promise<{ error: PostgrestError | null }> {
  const { error } = await supabase.from("matching_posts").insert(data);
  return { error: error ?? null };
}

/**
 * 매칭 게시글 단건 조회 (post id 기준)
 */
export async function getMatchingPostById(
  supabase: Client,
  postId: string
): Promise<{ data: MatchingPostRow | null; error: PostgrestError | null }> {
  const { data, error } = await supabase
    .from("matching_posts")
    .select("*")
    .eq("id", postId)
    .single();
  return { data: data ?? null, error: error ?? null };
}
