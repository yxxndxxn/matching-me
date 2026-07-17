// Unified User Profile Type for Matching Me App

import type { Grade, MatchingPostRow, ProfileRow } from "@/types/database";
import type { Dormitory, MajorCategory, SleepingHabit } from "@/lib/domain/options";
import {
  dormitories,
  majorCategories,
  sleepingHabits,
} from "@/lib/domain/options";

// 선택지 단일 소스는 lib/domain/options.ts — 기존 import 경로 유지를 위한 재export
export { dormitories, grades, majorCategories, sleepingHabits } from "@/lib/domain/options";
export type { Dormitory, MajorCategory, SleepingHabit } from "@/lib/domain/options";

/**
 * UI용 프로필 타입 (피드 카드·상세 등).
 * id: 샘플 데이터는 number, 실제 API는 post id (string UUID).
 * userId: 실제 API에서 프로필 소유자 식별용 (선택).
 */
export interface UserProfile {
  id: number | string;
  userId?: string;
  name: string;
  gender: "male" | "female";
  majorCategory: MajorCategory;
  grade: Grade;
  dormitory: Dormitory;
  otherContact: string;
  contact: string;
  chronotype: "morning" | "night";
  sleepingHabit: SleepingHabit;
  smoking: boolean;
  cleanliness: number;
  noiseSensitivity: number;
  introduction: string;
  avatarUrl?: string;
  matchScore?: number;
  /** 내 프로필과 일치하는 항목 태그 (예: ["잠버릇 일치", "비흡연자 동일"]) */
  matchTags?: string[];
  /** 포스트 등록일 (ISO string, 피드 카드용) */
  postedAt?: string;
}

/** DB ProfileRow → UI UserProfile (마이페이지 등) */
export function profileRowToUserProfile(
  row: ProfileRow,
  options?: { id?: string; matchScore?: number; matchTags?: string[] }
): UserProfile {
  return {
    id: options?.id ?? row.id,
    userId: row.id,
    name: row.name,
    gender: row.gender,
    majorCategory: row.major_category,
    grade: row.grade,
    dormitory: row.dormitory,
    otherContact: row.other_contact ?? "",
    contact: row.contact ?? "",
    chronotype: row.chronotype ?? "morning",
    sleepingHabit: row.sleeping_habit,
    smoking: row.smoking,
    cleanliness: row.cleanliness ?? 3,
    noiseSensitivity: row.noise_sensitivity ?? 3,
    introduction: row.introduction ?? "",
    avatarUrl: row.avatar_url ?? undefined,
    matchScore: options?.matchScore,
    matchTags: options?.matchTags,
  };
}

/** 피드 아이템 (post + profile) → UI UserProfile (id = post.id, matchScore = post.match_score) */
export function feedItemToUserProfile(item: {
  post: MatchingPostRow;
  profile: ProfileRow;
}): UserProfile {
  const base = profileRowToUserProfile(item.profile, {
    id: item.post.id,
    matchScore: item.post.match_score ?? undefined,
  });
  return { ...base, postedAt: item.post.created_at };
}

export function getMajorCategoryLabel(category: MajorCategory): string {
  const found = majorCategories.find((c) => c.value === category);
  return found?.label || category;
}

export function getDormitoryLabel(dormitory: Dormitory): string {
  const found = dormitories.find((d) => d.value === dormitory);
  return found?.label || dormitory;
}

export function getGenderLabel(gender: "male" | "female"): string {
  return gender === "male" ? "남" : "여";
}

export function getSleepingHabitLabel(habit: SleepingHabit): string {
  const found = sleepingHabits.find((h) => h.value === habit);
  return found?.label || habit;
}

export function getLifestyleTags(profile: UserProfile): string[] {
  const tags: string[] = [];
  tags.push(profile.chronotype === "morning" ? "아침형" : "밤형");
  const sleepingHabitLabel = getSleepingHabitLabel(profile.sleepingHabit);
  if (profile.sleepingHabit !== "none") tags.push(sleepingHabitLabel);
  tags.push(profile.smoking ? "흡연" : "비흡연");
  return tags;
}
