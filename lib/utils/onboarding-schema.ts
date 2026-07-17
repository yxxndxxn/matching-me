// Phase 3.5: 온보딩 폼 유효성 검사 (Zod) - db-schema ENUM/CHECK와 동일 규칙
// 선택지 값은 lib/domain/options.ts 단일 소스에서 파생

import { z } from "zod";
import {
  chronotypeValues,
  dormitoryValues,
  genderValues,
  grades,
  majorCategoryValues,
  sleepingHabitValues,
} from "@/lib/domain/options";

export const onboardingFormSchema = z.object({
  name: z.string().min(1, "이름을 입력해 주세요.").max(50, "이름은 50자 이하여야 해요."),
  gender: z.enum(genderValues, { required_error: "성별을 선택해 주세요." }),
  major_category: z.enum(majorCategoryValues, { required_error: "계열을 선택해 주세요." }),
  grade: z.enum(grades, { required_error: "학년을 선택해 주세요." }),
  dormitory: z.enum(dormitoryValues, { required_error: "학숙구분을 선택해 주세요." }),
  other_contact: z.string().max(200),
  contact: z.string().min(1, "연락처를 입력해 주세요.").max(50),
  chronotype: z.enum(chronotypeValues, { required_error: "생활 패턴을 선택해 주세요." }),
  sleeping_habit: z.enum(sleepingHabitValues, { required_error: "잠버릇을 선택해 주세요." }),
  smoking: z.boolean(),
  cleanliness: z.number().min(1, "1~5 사이로 선택해 주세요.").max(5),
  noise_sensitivity: z.number().min(1, "1~5 사이로 선택해 주세요.").max(5),
  introduction: z.string().min(1, "자기소개를 입력해 주세요.").max(500),
});

export type OnboardingFormSchemaType = z.infer<typeof onboardingFormSchema>;
