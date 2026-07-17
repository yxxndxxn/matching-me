// 루트 프록시(구 미들웨어): 세션 갱신 + 보호 경로(/dashboard, /profile, /onboarding) 미로그인 시 /login 리다이렉트
// 미리보기 모드에서는 Supabase를 건드리지 않고 모든 화면을 공개한다 (로그인·온보딩은 대시보드로 우회)

import { updateSession } from "@/lib/supabase/middleware";
import { NextResponse, type NextRequest } from "next/server";

const IS_PREVIEW_MODE = process.env.NEXT_PUBLIC_PREVIEW_MODE === "true";

export async function proxy(request: NextRequest) {
  if (IS_PREVIEW_MODE) {
    const { pathname } = request.nextUrl;
    if (
      pathname === "/" ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/onboarding")
    ) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * 다음을 제외한 모든 경로 매칭:
     * - _next/static (정적 파일)
     * - _next/image (이미지 최적화)
     * - favicon.ico
     * - 이미지 확장자
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
