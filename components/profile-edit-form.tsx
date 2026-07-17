"use client"

// 프로필 수정 폼: 현재 프로필 데이터로 폼 채움 → PUT /api/profile → 저장 후 콜백
// 필드 UI는 profile-form-fields.tsx 공유 (온보딩 폼과 동일 소스)

import React, { useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronLeft, Camera } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { onboardingFormSchema, type OnboardingFormSchemaType } from "@/lib/utils/onboarding-schema"
import type { UserProfile } from "@/lib/types"
import { toast } from "sonner"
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

interface ProfileEditFormProps {
  profile: UserProfile
  onSaved: () => void
  onCancel: () => void
}

function profileToDefaultValues(profile: UserProfile): Partial<OnboardingFormSchemaType> {
  return {
    name: profile.name,
    gender: profile.gender,
    major_category: profile.majorCategory,
    grade: profile.grade,
    dormitory: profile.dormitory,
    other_contact: profile.otherContact ?? "",
    contact: profile.contact ?? "",
    chronotype: profile.chronotype,
    sleeping_habit: profile.sleepingHabit,
    smoking: profile.smoking,
    cleanliness: profile.cleanliness ?? 3,
    noise_sensitivity: profile.noiseSensitivity ?? 3,
    introduction: profile.introduction ?? "",
  }
}

export function ProfileEditForm({ profile, onSaved, onCancel }: ProfileEditFormProps) {
  const [saving, setSaving] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile.avatarUrl)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<OnboardingFormSchemaType>({
    resolver: zodResolver(onboardingFormSchema),
    defaultValues: profileToDefaultValues(profile),
    mode: "onTouched",
  })
  const name = form.watch("name")

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/profile/avatar", { method: "POST", body: formData })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error("사진 업로드에 실패했어요.", { description: (json.error as string) ?? "다시 시도해 주세요." })
        return
      }
      const url = json.avatar_url as string
      if (url) setAvatarUrl(url)
      toast.success("사진이 변경되었어요. 저장하기를 눌러 반영해 주세요.")
    } catch {
      toast.error("사진 업로드에 실패했어요.", { description: "네트워크를 확인해 주세요." })
    } finally {
      setUploadingAvatar(false)
      e.target.value = ""
    }
  }

  const onSubmit = async (data: OnboardingFormSchemaType) => {
    setSaving(true)
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          avatar_url: avatarUrl ?? null,
          gender: data.gender,
          major_category: data.major_category,
          grade: data.grade,
          dormitory: data.dormitory,
          other_contact: data.other_contact || null,
          contact: data.contact || null,
          chronotype: data.chronotype,
          sleeping_habit: data.sleeping_habit,
          smoking: data.smoking,
          cleanliness: data.cleanliness,
          noise_sensitivity: data.noise_sensitivity,
          introduction: data.introduction || null,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error("저장에 실패했어요.", { description: (json.error as string) ?? "다시 시도해 주세요." })
        return
      }
      toast.success("프로필이 저장되었어요.")
      onSaved()
    } catch {
      toast.error("저장에 실패했어요.", { description: "네트워크를 확인해 주세요." })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen pb-24 bg-background flex flex-col">
      <div className="max-w-2xl mx-auto lg:max-w-4xl w-full flex flex-col flex-1">
        <div className="sticky top-0 z-10 bg-background border-b border-border px-6 py-4 flex items-center">
          <div className="w-10 shrink-0 flex items-center">
            <button type="button" onClick={onCancel} className="p-1 -ml-1 text-muted-foreground hover:text-foreground transition-colors" aria-label="뒤로">
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>
          <h1 className="flex-1 text-center text-lg font-semibold text-foreground">프로필 수정</h1>
          <div className="w-10 shrink-0" />
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 px-6 py-6 space-y-8">
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">프로필 사진</h2>
          <div className="flex flex-col items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="relative group rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              aria-label="프로필 사진 변경"
            >
              <Avatar className="size-24 border-4 border-primary/20">
                <AvatarImage src={avatarUrl || "/placeholder.svg"} alt={name} />
                <AvatarFallback className="bg-secondary text-secondary-foreground text-2xl font-semibold">
                  {name?.slice(0, 2).toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="size-8 text-white" />
              </span>
            </button>
            <p className="text-xs text-muted-foreground">클릭하여 사진 변경 (JPEG, PNG, WebP, 2MB 이하)</p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">기본 정보</h2>
          <NameField form={form} id="edit-name" />
          <GenderField form={form} />
          <MajorCategoryField form={form} />
          <GradeField form={form} />
          <DormitoryField form={form} />
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">연락처</h2>
          <ContactField form={form} id="edit-contact" placeholder="카카오톡 ID, 전화번호 등 연락 가능한 수단" />
          <OtherContactField form={form} id="edit-other_contact" placeholder="추가 연락처 (선택)" />
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">라이프스타일</h2>
          <ChronotypeField form={form} />
          <SleepingHabitField form={form} />
          <SmokingField form={form} />
          <RatingSliderField form={form} name="cleanliness" label="청결도" />
          <RatingSliderField form={form} name="noise_sensitivity" label="소음 민감도" />
          <IntroductionField form={form} id="edit-introduction" placeholder="자신을 소개해주세요" />
        </section>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1 h-12">
            취소
          </Button>
          <Button type="submit" disabled={saving} className="flex-1 h-12">
            {saving ? "저장 중…" : "저장하기"}
          </Button>
        </div>
        </form>
      </div>
    </div>
  )
}
