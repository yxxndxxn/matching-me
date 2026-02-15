# 파일 구조 (페이지·컴포넌트 기준)

라우트와 사용 컴포넌트를 매핑한 구조 문서입니다.

---

## 1. 라우트 → 페이지 → 컴포넌트 매핑

| URL | 페이지 파일 | 메인 컴포넌트 | 비고 |
|-----|-------------|----------------|------|
| `/` | `app/page.tsx` | (리다이렉트만) | → `/login` |
| `/login` | `app/(auth)/login/page.tsx` | `LoginContent` (동적) | `components/login-content.tsx` |
| `/onboarding` | `app/(onboarding)/onboarding/page.tsx` | `Onboarding` (동적) | `components/onboarding.tsx` |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | `FeedList` | 피드 메인 |
| `/dashboard/ai-recommended` | `app/(dashboard)/dashboard/ai-recommended/page.tsx` | (스텁 `null`) | 미구현 |
| `/dashboard/[id]` | `app/(dashboard)/dashboard/[id]/page.tsx` | (스텁 `null`) | 프로필 상세 미구현 |
| `/profile` | `app/(dashboard)/profile/page.tsx` | `ProfileView` (동적) | `components/profile-view.tsx` |
| `/profile/edit` | `app/(dashboard)/profile/edit/page.tsx` | `ProfileEditForm` | `components/profile-edit-form.tsx` |
| `/profile/bookmarks` | `app/(dashboard)/profile/bookmarks/page.tsx` | (인라인 찜 목록 + `ProfileDetailView`) | 별도 페이지 컴포넌트 없음 |
| `/about` | `app/(dashboard)/about/page.tsx` | (인라인 JSX) | 소개 페이지 |
| `/settings` | `app/(dashboard)/settings/page.tsx` | `SettingsPage` | `components/settings-page.tsx` |
| `/settings/privacy` | `app/(dashboard)/settings/privacy/page.tsx` | `PrivacyPage` | `components/privacy-page.tsx` |
| `/terms` | `app/terms/page.tsx` | `TermsPage` | `components/terms-page.tsx` |
| `/privacy` | `app/privacy/page.tsx` | `PrivacyPage` | `components/privacy-page.tsx` |
| `/error` | `app/error/page.tsx` | `ErrorFallbackView` | `components/error-fallback-view.tsx` |

---

## 2. 레이아웃 구조

```
app/layout.tsx                    ← 루트: Toaster, AppShell, dogLogo
├── (auth)/layout.tsx             ← 로그인 레이아웃
├── (onboarding)/layout.tsx       ← 온보딩 레이아웃
└── (dashboard)/layout.tsx        ← 대시보드 공통
    ├── AuthInitialProvider
    ├── RedirectToOnboarding
    ├── DailyLimitProvider
    ├── DashboardNavProvider
    ├── BackfillAiSummaryTrigger
    └── AppShell
        ├── Sidebar (lg 이상)
        ├── children (페이지 영역)
        └── BottomNav (lg 미만)
```

---

## 3. 페이지별 컴포넌트 트리

### 3.1 로그인 (`/login`)

```
app/(auth)/login/page.tsx
└── LoginContent (dynamic)  ← components/login-content.tsx
    ├── GoogleLogo (인라인)
    ├── LoginLoadingScreen (인라인)
    ├── Image (dog_charactor_crop)
    └── Link (terms, privacy)
```

### 3.2 온보딩 (`/onboarding`)

```
app/(onboarding)/onboarding/page.tsx
└── Onboarding (dynamic)  ← components/onboarding.tsx
    ├── Progress, Input, Textarea, Button, Slider, Label
    ├── onboardingFormSchema (lib/utils/onboarding-schema)
    └── majorCategories, dormitories, sleepingHabits (lib/types)
```

### 3.3 대시보드 피드 (`/dashboard`)

```
app/(dashboard)/dashboard/page.tsx
└── FeedList  ← components/domain/feed/feed-list.tsx
    ├── FeedBannerCarousel (dynamic)  ← components/domain/feed/feed-banner-carousel.tsx
    ├── FilterBar                     ← components/domain/feed/filter-bar.tsx
    ├── TabMenu                       ← components/tab-menu.tsx
    ├── FeedListSkeleton              ← components/domain/feed/feed-list-skeleton.tsx
    ├── FeedListError                 ← components/domain/feed/feed-list-error.tsx
    ├── CandidateCard                 ← components/domain/feed/candidate-card.tsx
    ├── EmptyState                    ← components/empty-state.tsx
    ├── FeedPagination                ← components/domain/feed/feed-pagination.tsx
    └── ProfileDetailView (dynamic)   ← components/domain/profile/profile-detail-view.tsx
```

### 3.4 마이페이지 (`/profile`)

```
app/(dashboard)/profile/page.tsx
└── ProfileView (dynamic)  ← components/profile-view.tsx
    ├── Avatar, Badge, Button
    ├── ProfileDetailView (dynamic)   ← 찜한 프로필 클릭 시
    ├── ProfileEditForm (dynamic)     ← 프로필 수정 탭 시
    ├── SavedRoommatesPage (인라인)   ← 내가 찜한 룸메이트
    ├── PlaceholderPage (인라인)       ← 알림 설정 등
    ├── LoadingState                  ← components/loading-state.tsx
    └── MenuItem / MenuItemLink (인라인)
```

### 3.5 프로필 수정 (`/profile/edit`)

```
app/(dashboard)/profile/edit/page.tsx
├── LoadingState
└── ProfileEditForm  ← components/profile-edit-form.tsx
    ├── Input, Textarea, Button, Slider, Label, Avatar
    └── onboardingFormSchema, lib/types
```

### 3.6 찜 목록 (`/profile/bookmarks`)

```
app/(dashboard)/profile/bookmarks/page.tsx
└── (인라인: 찜 목록 UI + ProfileDetailView)
    ├── useBookmarks, useContactReveal, useRevealedIds
    └── ProfileDetailView  ← components/domain/profile/profile-detail-view.tsx
```

### 3.7 설정 (`/settings`, `/settings/privacy`)

```
app/(dashboard)/settings/page.tsx
└── SettingsPage  ← components/settings-page.tsx
    ├── AlertDialog (로그아웃, 탈퇴)
    └── SUPPORT_KAKAO_OPEN_CHAT_URL (lib/utils/constants)

app/(dashboard)/settings/privacy/page.tsx
└── PrivacyPage   ← components/privacy-page.tsx
```

### 3.8 이용약관 / 개인정보처리방침 (`/terms`, `/privacy`)

```
app/terms/page.tsx    → TermsPage   ← components/terms-page.tsx
app/privacy/page.tsx  → PrivacyPage ← components/privacy-page.tsx
```

### 3.9 소개 (`/about`)

```
app/(dashboard)/about/page.tsx
└── (인라인 JSX: Image, Link, 아이콘 등)
```

### 3.10 에러 (`/error`)

```
app/error/page.tsx
└── ErrorFallbackView  ← components/error-fallback-view.tsx
```

---

## 4. 컴포넌트 폴더 구조 (권장 인식 기준)

```
components/
├── common/                    # 레이아웃·공통 UI
│   ├── AppShell.tsx           # 사이드바 + 하단 nav + children 래핑
│   ├── Sidebar.tsx            # 데스크톱 사이드바
│   ├── BottomNav.tsx          # 모바일 하단 탭 (경로 기반)
│   └── ScrollToTop.tsx        # 스크롤 맨 위로
│
├── providers/                 # React 컨텍스트
│   ├── auth-provider.tsx
│   ├── auth-initial-provider.tsx
│   ├── theme-provider.tsx
│   ├── daily-limit-provider.tsx
│   └── dashboard-nav-provider.tsx
│
├── domain/                    # 도메인별 기능
│   ├── feed/                  # 피드·매칭
│   │   ├── feed-list.tsx
│   │   ├── feed-banner-carousel.tsx
│   │   ├── feed-list-skeleton.tsx
│   │   ├── feed-list-error.tsx
│   │   ├── feed-pagination.tsx
│   │   ├── filter-bar.tsx
│   │   ├── candidate-card.tsx
│   │   ├── ai-summary-badge.tsx
│   │   └── __tests__/
│   └── profile/               # 프로필·상세
│       ├── profile-detail-view.tsx
│       └── (profile-card, profile-tags, contact-reveal-button → 미사용)
│
├── ui/                        # shadcn 기반 프리미티브
│   ├── button.tsx, input.tsx, card.tsx, avatar.tsx, ...
│   ├── sonner.tsx             # 토스트 (실제 사용)
│   └── carousel.tsx           # 배너 캐러셀에서 사용
│
├── login-content.tsx          # 로그인 페이지 본문
├── profile-view.tsx           # 마이페이지 메인
├── profile-edit-form.tsx      # 프로필 수정 폼
├── onboarding.tsx            # 온보딩 단일 폼
├── settings-page.tsx          # 설정 페이지
├── terms-page.tsx             # 이용약관 페이지
├── privacy-page.tsx           # 개인정보처리방침 페이지
├── empty-state.tsx            # 피드 빈 상태
├── loading-state.tsx          # 로딩 스피너
├── error-fallback-view.tsx    # 에러 화면
├── tab-menu.tsx               # 전체/AI 추천 탭
├── RedirectToOnboarding.tsx   # 온보딩 미완료 시 리다이렉트
└── BackfillAiSummaryTrigger.tsx  # AI 요약 백필 트리거
```

---

## 5. app 디렉터리 구조

```
app/
├── layout.tsx                 # 루트 레이아웃
├── page.tsx                   # / → 리다이렉트
├── error.tsx                  # 에러 바운더리
├── global-error.tsx
├── terms/page.tsx             # /terms
├── privacy/page.tsx           # /privacy
├── error/page.tsx             # /error
├── api/                       # API 라우트
│   ├── auth/callback/
│   ├── account/delete/
│   ├── profile/, profile/avatar/
│   ├── matching/reveal-contact/, pair-summary/
│   └── onboarding/backfill-ai-summary/
│
├── (auth)/
│   ├── layout.tsx
│   └── login/page.tsx         # /login
│
├── (onboarding)/
│   ├── layout.tsx
│   └── onboarding/
│       ├── page.tsx           # /onboarding
│       ├── actions.ts
│       └── step-1, step-2, step-3/page.tsx  # 스텁
│
└── (dashboard)/
    ├── layout.tsx             # AppShell, 프로바이더
    ├── page.tsx               # 스텁 (실제 메인은 /dashboard)
    ├── dashboard/
    │   ├── page.tsx           # /dashboard ← FeedList
    │   ├── ai-recommended/page.tsx  # 스텁
    │   └── [id]/page.tsx      # 스텁
    ├── profile/
    │   ├── page.tsx           # /profile
    │   ├── edit/page.tsx      # /profile/edit
    │   └── bookmarks/page.tsx # /profile/bookmarks
    ├── about/page.tsx         # /about
    ├── settings/
    │   ├── page.tsx           # /settings
    │   └── privacy/page.tsx   # /settings/privacy
    └── api/                   # matching/generate-summary 등
```

---

## 6. 훅·유틸·타입

| 용도 | 경로 |
|------|------|
| 피드 조회 | `hooks/use-matching-feed.ts` |
| 프로필 조회 | `hooks/use-profile.ts` |
| 찜 | `hooks/use-bookmarks.ts` |
| 연락처 공개 | `hooks/use-contact-reveal.ts` |
| 연락처 공개 ID | `hooks/use-revealed-ids.ts` |
| 일일 한도 | `hooks/use-daily-limit.ts` |
| 인증 | `hooks/use-auth.ts` |
| 모바일 감지 | `hooks/use-mobile.ts` |
| 타입·상수 | `lib/types.ts`, `lib/utils/format.ts`, `lib/utils/constants.ts`, `lib/utils/cn.ts` |
| DB 타입 | `types/database.ts` |
| Supabase | `lib/supabase/client.ts`, `server.ts`, `middleware.ts`, `admin.ts` |
| 쿼리 | `lib/supabase/queries/profiles.ts`, `matching-posts.ts`, `view-logs.ts`, `pair-ai-summaries.ts` |
| 매칭 점수 | `lib/matching/calculate-match-score.ts`, `get-matching-tags.ts` |
| AI 요약 | `lib/ai/matching-summary.ts` |

이 문서는 라우트·페이지·컴포넌트 관계를 한곳에서 참고하기 위한 것입니다. 실제 삭제/이동 시에는 `docs/unused-files-analysis.md`와 함께 보면 좋습니다.
