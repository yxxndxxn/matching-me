// 미리보기(운영 휴지기) 모드 — NEXT_PUBLIC_PREVIEW_MODE=true 일 때 활성화.
// DB(Supabase) 없이 화면을 둘러볼 수 있도록 로그인 우회 + 예시 데이터를 제공한다.
// 운영 재개 시 환경변수만 제거하면 전부 원래 동작으로 돌아간다.

import type { UserProfile } from "@/lib/types";
import type { FeedFilters } from "@/lib/supabase/queries/matching-posts";

export const IS_PREVIEW_MODE = process.env.NEXT_PUBLIC_PREVIEW_MODE === "true";

/** 미리보기 피드에 표시되는 예시 프로필 */
export const demoProfiles: UserProfile[] = [
  {
    id: "demo-1",
    name: "김하늘",
    gender: "male",
    majorCategory: "engineering",
    grade: "2학년",
    dormitory: "dongjak",
    otherContact: "",
    contact: "demo_sky",
    chronotype: "night",
    sleepingHabit: "none",
    smoking: false,
    cleanliness: 4,
    noiseSensitivity: 4,
    introduction: "(예시 프로필) 밤에 과제하고 아침엔 조용히 자는 편이에요. 서로 생활 패턴 존중하는 룸메이트를 찾습니다.",
    matchScore: 92,
    matchTags: ["생활 패턴 일치", "비흡연 동일"],
    postedAt: "2026-07-14T09:00:00Z",
  },
  {
    id: "demo-2",
    name: "이도윤",
    gender: "male",
    majorCategory: "social",
    grade: "3학년",
    dormitory: "dongjak",
    otherContact: "demo@example.com",
    contact: "demo_doyun",
    chronotype: "morning",
    sleepingHabit: "grinding",
    smoking: false,
    cleanliness: 3,
    noiseSensitivity: 2,
    introduction: "(예시 프로필) 아침형 인간입니다. 주말엔 본가에 자주 내려가요. 깔끔하게 지내려고 노력하는 편!",
    matchScore: 78,
    matchTags: ["비흡연 동일"],
    postedAt: "2026-07-12T12:00:00Z",
  },
  {
    id: "demo-3",
    name: "박서연",
    gender: "female",
    majorCategory: "humanities",
    grade: "1학년",
    dormitory: "eunpyeong",
    otherContact: "",
    contact: "demo_seoyeon",
    chronotype: "morning",
    sleepingHabit: "none",
    smoking: false,
    cleanliness: 5,
    noiseSensitivity: 5,
    introduction: "(예시 프로필) 새내기입니다! 일찍 자고 일찍 일어나요. 방은 항상 깨끗하게 유지하고 싶어요.",
    matchScore: 85,
    matchTags: ["잠버릇 일치", "청결도 비슷"],
    postedAt: "2026-07-15T18:30:00Z",
  },
  {
    id: "demo-4",
    name: "최지우",
    gender: "female",
    majorCategory: "arts",
    grade: "2학년",
    dormitory: "eunpyeong",
    otherContact: "",
    contact: "demo_jiwoo",
    chronotype: "night",
    sleepingHabit: "snoring",
    smoking: false,
    cleanliness: 3,
    noiseSensitivity: 2,
    introduction: "(예시 프로필) 작업 때문에 늦게 자는 날이 많아요. 소음에 둔감한 룸메이트면 좋겠습니다.",
    matchScore: 64,
    postedAt: "2026-07-10T08:00:00Z",
  },
  {
    id: "demo-5",
    name: "정민준",
    gender: "male",
    majorCategory: "natural",
    grade: "4학년",
    dormitory: "dongjak",
    otherContact: "",
    contact: "demo_minjun",
    chronotype: "morning",
    sleepingHabit: "none",
    smoking: true,
    cleanliness: 2,
    noiseSensitivity: 1,
    introduction: "(예시 프로필) 취준 중이라 도서관에 오래 있어요. 방에서는 푹 쉬는 게 최고라고 생각합니다.",
    matchScore: 55,
    postedAt: "2026-07-08T10:00:00Z",
  },
  {
    id: "demo-6",
    name: "한예은",
    gender: "female",
    majorCategory: "education",
    grade: "3학년",
    dormitory: "eunpyeong",
    otherContact: "",
    contact: "demo_yeeun",
    chronotype: "morning",
    sleepingHabit: "grinding",
    smoking: false,
    cleanliness: 4,
    noiseSensitivity: 3,
    introduction: "(예시 프로필) 임용 준비 중이에요. 규칙적으로 생활하는 편이라 비슷한 분이면 잘 맞을 것 같아요.",
    matchScore: 81,
    matchTags: ["생활 패턴 일치", "청결도 비슷"],
    postedAt: "2026-07-13T21:00:00Z",
  },
];

/** 미리보기 마이페이지에 표시되는 예시 내 프로필 */
export const demoMyProfile: UserProfile = {
  id: "demo-me",
  name: "미리보기",
  gender: "male",
  majorCategory: "engineering",
  grade: "2학년",
  dormitory: "dongjak",
  otherContact: "",
  contact: "matching_me",
  chronotype: "night",
  sleepingHabit: "none",
  smoking: false,
  cleanliness: 4,
  noiseSensitivity: 3,
  introduction: "(예시) 지금은 서비스 준비 기간이라 예시 프로필이 표시됩니다. 운영이 재개되면 내 프로필로 이용할 수 있어요.",
};

/** 피드 필터를 예시 데이터에 동일한 규칙으로 적용 (실서비스 필터 동작 재현) */
export function filterDemoProfiles(filters?: FeedFilters): UserProfile[] {
  let items = demoProfiles;
  if (!filters) return items;
  if (filters.dormitory && filters.dormitory !== "all")
    items = items.filter((p) => p.dormitory === filters.dormitory);
  if (filters.gender && filters.gender !== "all")
    items = items.filter((p) => p.gender === filters.gender);
  if (filters.major_category && filters.major_category !== "all")
    items = items.filter((p) => p.majorCategory === filters.major_category);
  if (filters.grade && filters.grade !== "all")
    items = items.filter((p) => p.grade === filters.grade);
  if (filters.smoking && filters.smoking !== "all")
    items = items.filter((p) => (filters.smoking === "smoker" ? p.smoking : !p.smoking));
  return items;
}
