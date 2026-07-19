-- matching_posts.user_id → profiles(id) FK 추가
--
-- 목적: PostgREST embed 조인(`select("*, profiles!inner(*)")`)을 가능하게 해서
--       피드 조회를 서버사이드 필터·페이지네이션으로 전환 (lib/supabase/queries/matching-posts.ts)
-- 배경: 기존 user_id FK는 auth.users(id)만 참조 → PostgREST가 profiles와의 관계를 알 수 없어
--       클라이언트에서 전량 조회 후 메모리 필터링하고 있었음.
-- 안전성: profiles.id 자체가 auth.users(id)를 참조하는 PK이고,
--         온보딩 플로우가 profiles 생성 후 matching_posts를 생성하므로 기존 데이터 위반 없음.
-- 적용: Supabase 프로젝트 복구 후 SQL Editor에서 실행.
--       미적용 상태에서도 앱은 기존(레거시) 경로로 자동 폴백하므로 동작에 문제 없음.

ALTER TABLE public.matching_posts
  ADD CONSTRAINT matching_posts_user_id_profiles_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- PostgREST 스키마 캐시 갱신 (embed 관계 즉시 인식)
NOTIFY pgrst, 'reload schema';
