// 도메인 선택지 단일 소스.
// 기숙사·계열·학년 등 선택지를 추가/변경할 때 이 파일만 수정하면
// 폼(온보딩·프로필 수정), 피드 필터, zod 검증, DB 타입에 모두 반영된다.
// (DB enum/CHECK 제약은 별도 마이그레이션 필요 — docs/database 참고)

export const genderValues = ["male", "female"] as const;
export type Gender = (typeof genderValues)[number];

export const chronotypeValues = ["morning", "night"] as const;
export type Chronotype = (typeof chronotypeValues)[number];

export const grades = ["1학년", "2학년", "3학년", "4학년"] as const;
export type Grade = (typeof grades)[number];

// Major Category options
export const majorCategories = [
  { value: "engineering", label: "공학" },
  { value: "humanities", label: "인문" },
  { value: "social", label: "사회" },
  { value: "natural", label: "자연" },
  { value: "arts", label: "예체능" },
  { value: "education", label: "교육" },
] as const;

export type MajorCategory = (typeof majorCategories)[number]["value"];
export const majorCategoryValues = majorCategories.map((o) => o.value) as [
  MajorCategory,
  ...MajorCategory[],
];

// Dormitory options (학숙구분)
export const dormitories = [
  { value: "dongjak", label: "동작관" },
  { value: "eunpyeong", label: "은평관" },
] as const;

export type Dormitory = (typeof dormitories)[number]["value"];
export const dormitoryValues = dormitories.map((o) => o.value) as [
  Dormitory,
  ...Dormitory[],
];

// Sleeping habit options (잠버릇)
export const sleepingHabits = [
  { value: "none", label: "없음" },
  { value: "grinding", label: "이갈이" },
  { value: "snoring", label: "코골이" },
] as const;

export type SleepingHabit = (typeof sleepingHabits)[number]["value"];
export const sleepingHabitValues = sleepingHabits.map((o) => o.value) as [
  SleepingHabit,
  ...SleepingHabit[],
];
