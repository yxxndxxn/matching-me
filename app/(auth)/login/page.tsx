"use client";

// Phase 3.1: Google OAuth 로그인 + 로그인/OAuth 에러 처리 (toast)
// 초기 JS 경량화: 로그인 폼·이미지 청크는 동적 로딩

import dynamic from "next/dynamic";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

const LoginContent = dynamic(
  () => import("@/components/login-content").then((m) => ({ default: m.LoginContent })),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 text-muted-foreground animate-spin" aria-hidden />
      </div>
    ),
  }
);

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="size-8 text-muted-foreground animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
