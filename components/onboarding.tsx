"use client"

// Phase 3.5: 온보딩 폼 유효성 검사 — react-hook-form + @hookform/resolvers/zod
// 필드 UI는 profile-form-fields.tsx 공유 (프로필 수정 폼과 동일 소스)

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { onboardingFormSchema, type OnboardingFormSchemaType } from "@/lib/utils/onboarding-schema"
import { MAX_DAILY_REVEALS } from "@/lib/utils/constants"
import {
  ChronotypeField,
  ContactField,
  DormitoryField,
  GenderField,
  GradeField,
  IntroductionField,
  MajorCategoryField,
  NameField,
  OtherContactField,
  RatingSliderField,
  SleepingHabitField,
  SmokingField,
} from "@/components/domain/profile/profile-form-fields"

/** 온보딩 제출 데이터 (Phase 2.2, 2.3: profiles + matching_posts) */
export interface OnboardingFormData {
  name: string;
  gender: "male" | "female";
  major_category: string;
  grade: string;
  dormitory: string;
  other_contact: string;
  contact: string;
  chronotype: "morning" | "night";
  sleeping_habit: string;
  smoking: boolean;
  cleanliness: number;
  noise_sensitivity: number;
  introduction: string;
}

interface OnboardingProps {
  onComplete: (data: OnboardingFormData) => void | Promise<void>;
  /** 프로필 완성 제출 중이면 true (버튼 비활성화 + 스피너) */
  isSubmitting?: boolean;
}

const defaultValues: Partial<OnboardingFormSchemaType> = {
  name: "",
  gender: undefined,
  major_category: undefined,
  grade: undefined,
  dormitory: undefined,
  other_contact: "",
  contact: "",
  chronotype: undefined,
  sleeping_habit: undefined,
  smoking: undefined,
  cleanliness: 3,
  noise_sensitivity: 3,
  introduction: "",
}

export function Onboarding({ onComplete, isSubmitting = false }: OnboardingProps) {
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1)

  const form = useForm<OnboardingFormSchemaType>({
    resolver: zodResolver(onboardingFormSchema),
    defaultValues,
    mode: "onTouched",
  })
  const { watch } = form
  const name = watch("name")
  const gender = watch("gender")
  const majorCategory = watch("major_category")
  const grade = watch("grade")
  const dormitory = watch("dormitory")
  const contact = watch("contact")
  const chronotype = watch("chronotype")
  const sleepingHabit = watch("sleeping_habit")
  const smoking = watch("smoking")
  const introduction = watch("introduction")

  const progress = (step / 3) * 100
  const onValid = (data: OnboardingFormSchemaType) => {
    void onComplete(data as OnboardingFormData)
  }
  const handleNext = () => {
    if (step < 3) {
      setDirection(1)
      setStep(step + 1)
    } else {
      if (!isSubmitting) form.handleSubmit(onValid)()
    }
  }
  const handleBack = () => { if (step > 1) { setDirection(-1); setStep(step - 1) } }
  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction > 0 ? -300 : 300, opacity: 0 }),
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="sticky top-0 z-10 bg-background pt-6 px-6 pb-4">
        <div className="flex items-center justify-center mb-6">
          <h1 className="text-xl font-bold text-primary tracking-tight">매칭미?</h1>
        </div>
        <div className="flex items-center mb-4">
          <div className="w-10 shrink-0 flex items-center">
            {step > 1 ? (
              <button onClick={handleBack} className="p-1 -ml-1 text-muted-foreground hover:text-foreground transition-colors" aria-label="뒤로">
                <ChevronLeft className="w-6 h-6" />
              </button>
            ) : null}
          </div>
          <div className="flex-1 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              {step === 1 && "기본 정보"}
              {step === 2 && "연락처"}
              {step === 3 && "라이프스타일"}
            </h2>
            <p className="text-sm text-muted-foreground">Step {step} of 3</p>
          </div>
          <div className="w-10 shrink-0" />
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>
      <div className="flex-1 px-6 overflow-visible">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div key={step} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: "easeInOut" }} className="h-full">
            {step === 1 && (
              <div className="space-y-6 py-4">
                <NameField form={form} />
                <GenderField form={form} />
                <MajorCategoryField form={form} />
                <GradeField form={form} />
                <DormitoryField form={form} />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-6 py-4">
                <ContactField
                  form={form}
                  placeholder="카카오톡 ID, 전화번호 등 연락 가능한 수단을 입력하세요"
                  helperText="카카오톡 ID 입력 시, 설정에서 ID 검색 허용을 활성화해주세요"
                />
                <OtherContactField
                  form={form}
                  placeholder="추가로 연락받을 수단이 있다면 입력하세요 ex) 이메일, 카카오톡 오픈채팅 주소 등"
                  helperText="선택 입력입니다."
                />
                <div className="pt-4">
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <p className="text-sm text-foreground">연락처 정보는 하루 최대 <span className="font-bold">{MAX_DAILY_REVEALS}명</span>의 룸메이트에게 즉시 공개할 수 있습니다.</p>
                  </div>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-6 py-4 pb-8">
                <ChronotypeField form={form} />
                <SleepingHabitField form={form} />
                <SmokingField form={form} />
                <RatingSliderField form={form} name="cleanliness" label="청결도" hints={{ left: "여유로운 편", right: "매우 깔끔" }} />
                <RatingSliderField form={form} name="noise_sensitivity" label="소음 민감도" hints={{ left: "둔감한 편", right: "매우 민감" }} />
                <IntroductionField form={form} placeholder="자신을 소개해주세요. 룸메이트에게 어필할 수 있는 내용을 적어보세요!" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="sticky bottom-0 px-6 py-4 bg-background border-t border-border">
        <Button
          onClick={handleNext}
          className="w-full h-12 text-base font-semibold"
          disabled={
            isSubmitting ||
            ((step === 1 && (!name || !gender || !majorCategory || !grade || !dormitory)) ||
              (step === 2 && !contact) ||
              (step === 3 && (chronotype === null || !sleepingHabit || smoking === null || !introduction)))
          }
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-5 shrink-0 animate-spin" />
              <span>저장 중...</span>
            </>
          ) : step === 3 ? (
            "프로필 완성하기"
          ) : (
            "다음"
          )}
        </Button>
      </div>
    </div>
  )
}
