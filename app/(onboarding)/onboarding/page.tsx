"use client";

// 온보딩 메인: 3단계 완료 시 Server Action → profiles + matching_posts → /dashboard (AI 요약은 백필)
// 초기 JS 경량화: Onboarding 폼은 동적 로딩

import dynamic from "next/dynamic";
import type { OnboardingFormData } from "@/components/onboarding";
import { completeOnboarding } from "../actions";
import { createClient } from "@/lib/supabase/client";
import { hasProfile } from "@/lib/supabase/queries/profiles";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const Onboarding = dynamic(
  () => import("@/components/onboarding").then((m) => ({ default: m.Onboarding })),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
        <Loader2 className="size-10 text-primary animate-spin mb-4" aria-hidden />
        <p className="text-sm text-muted-foreground">준비 중이에요</p>
      </div>
    ),
  }
);

export default function OnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    void hasProfile(supabase, user.id).then(({ exists }) => {
      if (exists) router.replace("/dashboard");
      else setReady(true);
    });
  }, [user, router]);

  async function handleComplete(data: OnboardingFormData) {
    if (!user) return;
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await completeOnboarding(data);
      if (result.success) {
        window.location.href = "/dashboard";
        return;
      }
      toast.error("저장에 실패했어요.", {
        description: result.error || "다시 시도해 주세요.",
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (!user || !ready) return null;
  return <Onboarding onComplete={handleComplete} isSubmitting={isSubmitting} />;
}
