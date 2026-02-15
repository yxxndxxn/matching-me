"use client"

import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

const ProfileView = dynamic(
  () => import("@/components/profile-view").then((m) => ({ default: m.ProfileView })),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="size-10 text-primary animate-spin" aria-hidden />
        <p className="text-sm text-muted-foreground mt-3">프로필을 불러오는 중이에요</p>
      </div>
    ),
  }
)

export default function ProfilePage() {
  return <ProfileView />
}
