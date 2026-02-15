# 사용하지 않는 파일·폴더 분석

분석 일자: 2026-02-15  
기준: `import` 참조 및 라우트 사용 여부

---

## ✅ 정리 완료 (2026-02-15 반영)

- **1번 전체 삭제**: `home-view.tsx`, `bottom-nav.tsx`, `profile-card.tsx`, `profile-tags.tsx`, `contact-reveal-button.tsx`, `domain/layout/header.tsx`, `dashboard-nav.tsx`, `domain/auth/auth-guard.tsx`, `ui/button-group.tsx`, `ui/command.tsx`, `ui/use-toast.ts`, `ui/toaster.tsx`, `lib/utils/validation.ts`
- **2번 전체 삭제**: `domain/onboarding/contact-form.tsx`, `lifestyle-form.tsx`, `basic-info-form.tsx`, `step-form-wrapper.tsx`
- **5번 일부**: `feed-banner-carousel.tsx`에서 `dogExcited` import 제거, `lib/types.ts`에서 `sampleProfiles` 제거
- **3번·4번**: 스텁 라우트·미사용 UI 프리미티브는 유지 (필요 시 추후 제거)

---

## 1. 완전히 사용되지 않는 컴포넌트/파일 (삭제 완료)

| 경로 | 설명 |
|------|------|
| `components/home-view.tsx` | `HomeView` — 앱에서 import하는 곳 없음. 루트는 리다이렉트만 하고, 피드는 `FeedList` 사용. |
| `components/bottom-nav.tsx` | `BottomNav(activeTab, onTabChange)` — 사용처 없음. 실제 사용은 `common/BottomNav.tsx`(경로 기반). |
| `components/domain/profile/profile-card.tsx` | `ProfileCard` — import하는 파일 없음. |
| `components/domain/profile/profile-tags.tsx` | `ProfileTags` — import하는 파일 없음. |
| `components/domain/profile/contact-reveal-button.tsx` | `ContactRevealButton` — import하는 파일 없음. |
| `components/domain/layout/header.tsx` | `Header` — import하는 파일 없음. |
| `components/domain/layout/dashboard-nav.tsx` | `DashboardNav` — import하는 파일 없음. (네비 컨텍스트는 `dashboard-nav-provider` 사용) |
| `components/domain/auth/auth-guard.tsx` | `AuthGuard` — import하는 파일 없음. |
| `components/ui/button-group.tsx` | `ButtonGroup` 등 — import하는 파일 없음. |
| `components/ui/command.tsx` | `Command` (cmdk) — import하는 파일 없음. |
| `components/ui/use-toast.ts` | `useToast` — 레이아웃은 `sonner` 사용. 이 토스트 시스템 미사용. |
| `components/ui/toaster.tsx` | Radix 스타일 `Toaster` — import하는 파일 없음. (앱은 `sonner`) |
| `lib/utils/validation.ts` | 검증 유틸 — import하는 파일 없음. |

---

## 2. 사용되지 않는 도메인 온보딩 컴포넌트 (삭제 완료)

단일 `components/onboarding.tsx`만 사용 중. 아래 4개 파일은 삭제됨.

| 경로 |
|------|
| `components/domain/onboarding/contact-form.tsx` |
| `components/domain/onboarding/lifestyle-form.tsx` |
| `components/domain/onboarding/basic-info-form.tsx` |
| `components/domain/onboarding/step-form-wrapper.tsx` |

---

## 3. 스텁/빈 페이지 (기능 없음)

| 경로 | 내용 |
|------|------|
| `app/(onboarding)/onboarding/step-1/page.tsx` | `return null` (온보딩은 단일 페이지로 진행) |
| `app/(onboarding)/onboarding/step-2/page.tsx` | 동일 |
| `app/(onboarding)/onboarding/step-3/page.tsx` | 동일 |
| `app/(dashboard)/dashboard/ai-recommended/page.tsx` | `return null` |
| `app/(dashboard)/dashboard/[id]/page.tsx` | `return null` (프로필 상세 페이지 미구현) |
| `app/(dashboard)/api/matching/generate-summary/route.ts` | `501 Not Implemented` |

---

## 4. 사용되지 않는 UI 프리미티브 (shadcn)

다른 컴포넌트에서 **import하지 않음**. 추후 기능에서 쓸 계획이 있으면 유지 가능.

| 경로 |
|------|
| `components/ui/calendar.tsx` |
| `components/ui/drawer.tsx` |
| `components/ui/chart.tsx` |
| `components/ui/input-otp.tsx` |
| `components/ui/field.tsx` |
| `components/ui/empty.tsx` |
| `components/ui/breadcrumb.tsx` |
| `components/ui/context-menu.tsx` |
| `components/ui/hover-card.tsx` |
| `components/ui/resizable.tsx` |
| `components/ui/menubar.tsx` |
| `components/ui/accordion.tsx` |
| `components/ui/pagination.tsx` |

---

## 5. 미사용 에셋/데이터 (정리 완료)

| 항목 | 설명 | 조치 |
|------|------|------|
| `dog_excited.png` import | 배너 캐러셀에서 미사용 | ✅ import 제거 (에셋 파일은 유지) |
| `lib/types.ts`의 `sampleProfiles` | `home-view` 전용이었음 | ✅ 제거함 |

---

## 6. 사용 중인 것 (참고)

- **네비**: `components/common/BottomNav.tsx` (경로 기반) — `AppShell`에서 사용.
- **토스트**: `components/ui/sonner.tsx` — `app/layout.tsx`에서 사용.
- **온보딩**: `components/onboarding.tsx` — 단일 페이지 온보딩.
- **대시보드**: `FeedList` → `feed-list.tsx`, 배너/필터/카드 등.

---

## 권장 조치 요약

1. **삭제해도 되는 것**: 1번 전체, 2번 도메인 온보딩 4개 파일, `lib/utils/validation.ts`.
2. **정리 권장**: 3번 스텁 라우트/API — 제거하거나 “준비 중” UI로 통일.
3. **선택**: 4번 UI 프리미티브 — 사용 계획 없으면 삭제, 있으면 유지.
4. ~~**소소한 정리**~~ → 완료 (dogExcited import·sampleProfiles 제거).
