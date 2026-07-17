"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Search, User, Settings, Info } from "lucide-react"

import { cn } from "@/lib/utils/cn"
import { MAX_DAILY_REVEALS } from "@/lib/utils/constants"
import { useAuth } from "@/hooks/use-auth"
import { useDailyLimitContext } from "@/components/providers/daily-limit-provider"
import { useDashboardNav } from "@/components/providers/dashboard-nav-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export interface SidebarProps {
  /** @deprecated 연락처 공개 남은 횟수는 DailyLimitContext로 공유 */
  dailyRevealsRemaining?: number
}

export function Sidebar({ dailyRevealsRemaining: _propRemaining }: SidebarProps) {
  const pathname = usePathname()
  const { user } = useAuth()
  const { remaining: dailyRevealsRemaining } = useDailyLimitContext()
  const { clearFeedSelection } = useDashboardNav()
  const isHome = pathname === "/dashboard" || pathname === "/" || pathname.startsWith("/dashboard/")
  const isProfile = pathname.startsWith("/profile") && !pathname.startsWith("/settings")
  const isSettings = pathname === "/settings" || pathname.startsWith("/settings/")
  const sidebarAvatarUrl =
    (user?.user_metadata?.avatar_url as string | undefined) ??
    (user?.user_metadata?.picture as string | undefined)

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border flex-col z-40">
      <Link
        href="/dashboard"
        className="w-full p-6 border-b border-border text-left hover:bg-muted/30 transition-colors"
        onClick={clearFeedSelection}
      >
        <h1 className="text-xl font-bold text-primary">매칭미?</h1>
        <p className="text-xs text-muted-foreground mt-1">
          남도학숙생을 위한 룸메이트 매칭 플랫폼
        </p>
      </Link>
      <nav className="flex-1 p-4 space-y-1">
        <Link
          href="/dashboard"
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
            isHome
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          )}
        >
          <Search className="size-5 shrink-0" />
          룸메찾기
        </Link>
        <Link
          href="/profile"
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
            isProfile
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          )}
        >
          <User className="size-5 shrink-0" />
          마이페이지
        </Link>
        <Link
          href="/settings"
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
            isSettings
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          )}
        >
          <Settings className="size-5 shrink-0" />
          설정
        </Link>
        <Link
          href="/about"
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
            pathname === "/about"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          )}
        >
          <Info className="size-5 shrink-0" />
          서비스 소개
        </Link>
      </nav>
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-4 py-3 bg-muted/30 rounded-xl">
          <Avatar className="size-10 shrink-0 border-2 border-primary/20">
            <AvatarImage src={sidebarAvatarUrl} alt="" />
            <AvatarFallback className="bg-primary/20 text-primary text-sm font-medium">
              {user?.user_metadata?.name ? String(user.user_metadata.name).slice(0, 2).toUpperCase() : "나"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              내 프로필
            </p>
            <p className="text-xs text-muted-foreground">
              연락처 공개 {dailyRevealsRemaining}/{MAX_DAILY_REVEALS}
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
