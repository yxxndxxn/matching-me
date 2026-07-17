import { AppShell } from "@/components/common/AppShell"
import { DashboardNavProvider } from "@/components/providers/dashboard-nav-provider"
import { DailyLimitProvider } from "@/components/providers/daily-limit-provider"
import { AuthInitialProvider } from "@/components/providers/auth-initial-provider"
import { RedirectToOnboarding } from "@/components/RedirectToOnboarding"
import { BackfillAiSummaryTrigger } from "@/components/BackfillAiSummaryTrigger"
import { PreviewNotice } from "@/components/common/PreviewNotice"
import { IS_PREVIEW_MODE } from "@/lib/preview"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 미리보기 모드: Supabase 호출 없이 공개 화면 렌더 (인증·온보딩 체크·AI 백필 생략)
  if (IS_PREVIEW_MODE) {
    return (
      <AuthInitialProvider initialUser={null}>
        <DailyLimitProvider>
          <DashboardNavProvider>
            <PreviewNotice />
            <AppShell>{children}</AppShell>
          </DashboardNavProvider>
        </DailyLimitProvider>
      </AuthInitialProvider>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return (
    <AuthInitialProvider initialUser={user ?? null}>
      <RedirectToOnboarding>
        <DailyLimitProvider>
          <DashboardNavProvider>
            <BackfillAiSummaryTrigger />
            <AppShell>{children}</AppShell>
          </DashboardNavProvider>
        </DailyLimitProvider>
      </RedirectToOnboarding>
    </AuthInitialProvider>
  )
}
