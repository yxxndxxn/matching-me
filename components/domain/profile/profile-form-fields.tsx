"use client"

// 온보딩·프로필 수정 폼이 공유하는 필드 컴포넌트.
// 프로필 항목을 추가할 때: lib/domain/options.ts(선택지) + onboarding-schema.ts(검증) +
// 여기(필드 UI) 한 벌만 만들면 두 폼에 모두 반영된다.

import { useState } from "react"
import type { UseFormReturn } from "react-hook-form"
import { ChevronDown, Check, User, Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils/cn"
import type { OnboardingFormSchemaType } from "@/lib/utils/onboarding-schema"
import {
  dormitories,
  grades,
  majorCategories,
  sleepingHabits,
} from "@/lib/domain/options"

type ProfileForm = UseFormReturn<OnboardingFormSchemaType>

/** 선택형 버튼 공통 스타일 (선택됨/기본) */
function optionButtonClass(selected: boolean, extra: string) {
  return cn(
    extra,
    "rounded-xl border-2 text-sm font-medium transition-all duration-200",
    selected
      ? "border-primary bg-primary/5 text-primary"
      : "border-border bg-card text-foreground hover:border-primary/50"
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

export function NameField({ form, id = "name" }: { form: ProfileForm; id?: string }) {
  const { register, formState: { errors } } = form
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">성명</Label>
      <Input id={id} placeholder="이름을 입력하세요" {...register("name")} className="h-12 bg-card" />
      <FieldError message={errors.name?.message} />
    </div>
  )
}

export function GenderField({ form }: { form: ProfileForm }) {
  const gender = form.watch("gender")
  const options = [
    { value: "male" as const, label: "남성", icon: User },
    { value: "female" as const, label: "여성", icon: Users },
  ]
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">성별</Label>
      <div className="grid grid-cols-2 gap-3">
        {options.map(({ value, label, icon: Icon }) => {
          const selected = gender === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => form.setValue("gender", value)}
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200",
                selected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"
              )}
            >
              <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-colors", selected ? "bg-primary/10" : "bg-muted")}>
                <Icon className={cn("w-6 h-6", selected ? "text-primary" : "text-muted-foreground")} />
              </div>
              <span className={cn("font-medium", selected ? "text-primary" : "text-foreground")}>{label}</span>
            </button>
          )
        })}
      </div>
      <FieldError message={form.formState.errors.gender?.message} />
    </div>
  )
}

export function MajorCategoryField({ form }: { form: ProfileForm }) {
  const [open, setOpen] = useState(false)
  const majorCategory = form.watch("major_category")
  const selectedLabel = majorCategories.find((c) => c.value === majorCategory)?.label
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">계열</Label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className={cn(
            "w-full h-12 px-4 flex items-center justify-between rounded-lg border bg-card text-left transition-colors",
            majorCategory ? "text-foreground" : "text-muted-foreground",
            open ? "border-primary ring-2 ring-primary/20" : "border-input"
          )}
        >
          <span>{selectedLabel ?? "계열을 선택하세요"}</span>
          <ChevronDown className={cn("size-4 text-muted-foreground transition-transform duration-200", open && "rotate-180")} />
        </button>
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-[100] max-h-64 overflow-y-auto">
            <div className="py-1">
              {majorCategories.map((category) => {
                const isSelected = majorCategory === category.value
                return (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() => { form.setValue("major_category", category.value); setOpen(false) }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-3 text-sm transition-colors",
                      isSelected ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"
                    )}
                  >
                    <span>{category.label}</span>
                    {isSelected && <Check className="size-4" />}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
      <FieldError message={form.formState.errors.major_category?.message} />
    </div>
  )
}

export function GradeField({ form }: { form: ProfileForm }) {
  const grade = form.watch("grade")
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">학년</Label>
      <div className="grid grid-cols-4 gap-2">
        {grades.map((g) => (
          <button key={g} type="button" onClick={() => form.setValue("grade", g)} className={optionButtonClass(grade === g, "py-3 px-2")}>
            {g}
          </button>
        ))}
      </div>
      <FieldError message={form.formState.errors.grade?.message} />
    </div>
  )
}

export function DormitoryField({ form }: { form: ProfileForm }) {
  const dormitory = form.watch("dormitory")
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">학숙구분</Label>
      <div className="grid grid-cols-2 gap-3">
        {dormitories.map((dorm) => (
          <button key={dorm.value} type="button" onClick={() => form.setValue("dormitory", dorm.value)} className={optionButtonClass(dormitory === dorm.value, "py-4 px-4")}>
            {dorm.label}
          </button>
        ))}
      </div>
      <FieldError message={form.formState.errors.dormitory?.message} />
    </div>
  )
}

export function ContactField({
  form,
  id = "contact",
  placeholder,
  helperText,
}: {
  form: ProfileForm
  id?: string
  placeholder: string
  helperText?: string
}) {
  const { register, formState: { errors } } = form
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">연락처</Label>
      <Input id={id} placeholder={placeholder} {...register("contact")} className="h-12 bg-card" />
      <FieldError message={errors.contact?.message} />
      {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
    </div>
  )
}

export function OtherContactField({
  form,
  id = "other_contact",
  placeholder,
  helperText,
}: {
  form: ProfileForm
  id?: string
  placeholder: string
  helperText?: string
}) {
  const { register } = form
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">기타 연락처</Label>
      <Input id={id} placeholder={placeholder} {...register("other_contact")} className="h-12 bg-card" />
      {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
    </div>
  )
}

export function ChronotypeField({ form }: { form: ProfileForm }) {
  const chronotype = form.watch("chronotype")
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">생활 패턴</Label>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => form.setValue("chronotype", "morning")} className={optionButtonClass(chronotype === "morning", "py-3 px-4")}>아침형</button>
        <button type="button" onClick={() => form.setValue("chronotype", "night")} className={optionButtonClass(chronotype === "night", "py-3 px-4")}>밤형</button>
      </div>
      <FieldError message={form.formState.errors.chronotype?.message} />
    </div>
  )
}

export function SleepingHabitField({ form }: { form: ProfileForm }) {
  const sleepingHabit = form.watch("sleeping_habit")
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">잠버릇</Label>
      <div className="grid grid-cols-3 gap-2">
        {sleepingHabits.map((habit) => (
          <button key={habit.value} type="button" onClick={() => form.setValue("sleeping_habit", habit.value)} className={optionButtonClass(sleepingHabit === habit.value, "py-3 px-3")}>
            {habit.label}
          </button>
        ))}
      </div>
      <FieldError message={form.formState.errors.sleeping_habit?.message} />
    </div>
  )
}

export function SmokingField({ form }: { form: ProfileForm }) {
  const smoking = form.watch("smoking")
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">흡연 여부</Label>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => form.setValue("smoking", false)} className={optionButtonClass(smoking === false, "py-3 px-4")}>비흡연</button>
        <button type="button" onClick={() => form.setValue("smoking", true)} className={optionButtonClass(smoking === true, "py-3 px-4")}>흡연</button>
      </div>
      <FieldError message={form.formState.errors.smoking?.message} />
    </div>
  )
}

export function RatingSliderField({
  form,
  name,
  label,
  hints,
}: {
  form: ProfileForm
  name: "cleanliness" | "noise_sensitivity"
  label: string
  hints?: { left: string; right: string }
}) {
  const value = form.watch(name)
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-foreground">{label}</Label>
        <span className="text-sm font-semibold text-primary">{value}/5</span>
      </div>
      <Slider value={[value]} onValueChange={(v) => form.setValue(name, v[0] ?? 3)} min={1} max={5} step={1} className="w-full" />
      {hints && (
        <div className="flex justify-between text-xs text-muted-foreground"><span>{hints.left}</span><span>{hints.right}</span></div>
      )}
      <FieldError message={form.formState.errors[name]?.message} />
    </div>
  )
}

export function IntroductionField({
  form,
  id = "introduction",
  placeholder,
}: {
  form: ProfileForm
  id?: string
  placeholder: string
}) {
  const { register, formState: { errors } } = form
  const introduction = form.watch("introduction")
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">자기소개</Label>
      <Textarea id={id} placeholder={placeholder} {...register("introduction")} className="min-h-[120px] bg-card resize-none" maxLength={500} />
      <FieldError message={errors.introduction?.message} />
      <p className="text-xs text-muted-foreground text-right">{introduction.length}/500</p>
    </div>
  )
}
