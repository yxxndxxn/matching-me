"use client"

// Phase 3.7: 피드 로딩·빈 목록·에러 (Skeleton, Empty state, 에러 시 toast) / Phase 3.8: 찜 추가·삭제 피드백 (toast)
// INP 개선: 배너 캐러셀·프로필 상세는 동적 로딩으로 초기 JS 경량화

import dynamic from "next/dynamic"
import { useState, useMemo, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { FilterBar, type FilterState } from "@/components/domain/feed/filter-bar"
import { TabMenu } from "@/components/tab-menu"
import { CandidateCard } from "@/components/domain/feed/candidate-card"
import { EmptyState } from "@/components/empty-state"
import { FeedListSkeleton } from "@/components/domain/feed/feed-list-skeleton"
import { FeedListError } from "@/components/domain/feed/feed-list-error"
import { FeedPagination } from "@/components/domain/feed/feed-pagination"

const FeedBannerCarousel = dynamic(
  () => import("@/components/domain/feed/feed-banner-carousel").then((m) => ({ default: m.FeedBannerCarousel })),
  {
    ssr: false,
    loading: () => (
      <div
        className="bg-gradient-to-br from-primary/10 via-primary/5 to-background px-4 sm:px-6 pt-14 lg:pt-8 overflow-hidden min-h-[140px] lg:min-h-[152px]"
        aria-hidden
      />
    ),
  }
)

const ProfileDetailView = dynamic(
  () =>
    import("@/components/domain/profile/profile-detail-view").then((m) => ({ default: m.ProfileDetailView })),
  { ssr: false }
)
import { useMatchingFeed } from "@/hooks/use-matching-feed"
import { useBookmarks } from "@/hooks/use-bookmarks"
import { useDailyLimitContext } from "@/components/providers/daily-limit-provider"
import { useDashboardNav } from "@/components/providers/dashboard-nav-provider"
import { useContactReveal, type RevealedContact } from "@/hooks/use-contact-reveal"
import { useRevealedIds } from "@/hooks/use-revealed-ids"
import type { UserProfile } from "@/lib/types"
import { AI_MATCH_SCORE_THRESHOLD, MAX_DAILY_REVEALS } from "@/lib/utils/constants"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { ChevronUp } from "lucide-react"

const tabs = [
  { id: "all", label: "전체 매칭" },
  { id: "ai", label: "AI 추천" },
]

const AI_PAGE_SIZE = 12

export function FeedList() {
  const [activeTab, setActiveTab] = useState("all")
  const [selectedCandidate, setSelectedCandidate] = useState<UserProfile | null>(null)
  const [filters, setFilters] = useState<FilterState>({
    dormitory: "all",
    gender: "all",
    majorCategory: "all",
    grade: "all",
    smoking: "all",
  })

  const feedFilters = useMemo(
    () => ({
      dormitory: filters.dormitory !== "all" ? filters.dormitory : undefined,
      gender: filters.gender !== "all" ? filters.gender : undefined,
      major_category: filters.majorCategory !== "all" ? filters.majorCategory : undefined,
      grade: filters.grade !== "all" ? filters.grade : undefined,
      smoking: filters.smoking !== "all" ? filters.smoking : undefined,
    }),
    [filters]
  )

  const { profiles, loading, error, refetch, page, setPage, totalPages, fetchAll } = useMatchingFeed(
    feedFilters,
    { fetchAll: activeTab === "ai" }
  )
  const [aiPage, setAiPage] = useState(1)
  const { add: addBookmark, remove: removeBookmark, isBookmarked } = useBookmarks()
  const { remaining: dailyRevealsRemaining } = useDailyLimitContext()
  const { reveal: revealContact } = useContactReveal()
  const { revealedIds, addRevealedId } = useRevealedIds()
  const { registerClearFeedSelection } = useDashboardNav()
  const [revealedContacts, setRevealedContacts] = useState<Record<string, RevealedContact>>({})
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const unregister = registerClearFeedSelection(() => setSelectedCandidate(null))
    return unregister
  }, [registerClearFeedSelection])

  useEffect(() => {
    if (error) {
      toast.error("피드를 불러오지 못했어요.", { description: "아래에서 다시 시도해 주세요." })
    }
  }, [error])

  const aiFilteredAndSorted = useMemo(() => {
    return profiles
      .filter((p) => (p.matchScore ?? 0) >= AI_MATCH_SCORE_THRESHOLD)
      .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
  }, [profiles])

  const displayedCandidates = useMemo(() => {
    if (activeTab === "all") return profiles
    const start = (aiPage - 1) * AI_PAGE_SIZE
    return aiFilteredAndSorted.slice(start, start + AI_PAGE_SIZE)
  }, [activeTab, profiles, aiFilteredAndSorted, aiPage])

  const effectivePage = activeTab === "ai" ? aiPage : page
  const effectiveTotalPages =
    activeTab === "ai"
      ? Math.max(1, Math.ceil(aiFilteredAndSorted.length / AI_PAGE_SIZE))
      : totalPages

  const setEffectivePage = (p: number) => {
    if (activeTab === "ai") setAiPage(p)
    else setPage(p)
  }

  const handleSaveProfile = async (profile: UserProfile) => {
    const postId = String(profile.id)
    const { error: err } = await addBookmark(postId)
    if (err) toast.error("찜 추가에 실패했어요")
    else toast.success("찜 목록에 추가했어요")
  }

  const handleUnsaveProfile = async (profileId: number | string) => {
    const { error: err } = await removeBookmark(String(profileId))
    if (err) toast.error("찜 해제에 실패했어요")
    else toast.success("찜 해제했어요")
  }

  const handleRevealContact = async (profile: UserProfile): Promise<boolean> => {
    const postId = String(profile.id)
    const { success, error: err, contact } = await revealContact(postId)
    if (success) {
      addRevealedId(postId)
      if (contact) setRevealedContacts((prev) => ({ ...prev, [postId]: contact }))
      toast.success("연락처가 공개되었어요.")
      return true
    }
    toast.error(err ?? "연락처 공개에 실패했어요")
    return false
  }

  const isProfileSaved = (profileId: number | string) => isBookmarked(String(profileId))
  const isProfileRevealed = (profileId: number | string) => revealedIds.has(String(profileId))

  const toggleSave = (profile: UserProfile) => {
    if (isProfileSaved(profile.id)) handleUnsaveProfile(profile.id)
    else handleSaveProfile(profile)
  }

  const handleViewProfile = (candidate: UserProfile) => setSelectedCandidate(candidate)
  const handleBackFromProfile = () => setSelectedCandidate(null)
  const handleFilterChange = (newFilters: FilterState) => setFilters(newFilters)
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
    setPage(1)
    setAiPage(1)
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [effectivePage])

  if (selectedCandidate) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="profile-detail"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <ProfileDetailView
            profile={selectedCandidate}
            onBack={handleBackFromProfile}
            dailyRevealsRemaining={dailyRevealsRemaining}
            maxDailyReveals={MAX_DAILY_REVEALS}
            onRevealContact={handleRevealContact}
            isRevealed={isProfileRevealed(selectedCandidate.id)}
            revealedContact={revealedContacts[String(selectedCandidate.id)]}
          />
        </motion.div>
      </AnimatePresence>
    )
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" })

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <FeedBannerCarousel />
      <FilterBar onFilterChange={handleFilterChange} />
      <TabMenu activeTab={activeTab} onTabChange={handleTabChange} tabs={tabs} />
      <main className="px-4 sm:px-6 lg:px-6 py-8">
        <div className="max-w-2xl mx-auto lg:max-w-4xl">
          {loading ? (
            <FeedListSkeleton />
          ) : error ? (
            <FeedListError onRetry={() => refetch()} />
          ) : profiles.length > 0 ? (
            <div className="space-y-8">
              {displayedCandidates.length > 0 ? (
                <div className="space-y-4 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
                  {displayedCandidates.map((profile) => (
                    <CandidateCard
                      key={profile.id}
                      profile={profile}
                      isSaved={isProfileSaved(profile.id)}
                      onSave={() => toggleSave(profile)}
                      onViewProfile={() => handleViewProfile(profile)}
                      isAiRecommended={activeTab === "ai"}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm text-muted-foreground">
                    {activeTab === "ai" && aiFilteredAndSorted.length === 0
                      ? "AI 추천 룸메이트가 없어요. 전체 매칭을 확인해 보세요."
                      : `이 페이지에는 ${activeTab === "ai" ? "AI 추천 " : ""}룸메이트가 없어요.`}
                  </p>
                  {!(activeTab === "ai" && aiFilteredAndSorted.length === 0) && (
                    <p className="text-xs text-muted-foreground mt-1">다른 페이지를 확인해 보세요.</p>
                  )}
                </div>
              )}
              <FeedPagination
                page={effectivePage}
                totalPages={effectiveTotalPages}
                onPageChange={setEffectivePage}
              />
            </div>
          ) : (
            <EmptyState onUpdatePreferences={() => refetch()} />
          )}
        </div>
      </main>
      {showScrollTop && (
        <Button
          onClick={scrollToTop}
          aria-label="맨 위로"
          className="fixed bottom-22 right-4 lg:bottom-10 lg:right-8 z-50 size-12 rounded-full bg-white text-foreground shadow-[0_2px_8px_rgba(0,0,0,0.12)] hover:bg-gray-50 dark:bg-card dark:text-foreground dark:shadow-[0_2px_8px_rgba(0,0,0,0.2)] dark:hover:bg-card/90"
          size="icon"
        >
          <ChevronUp className="size-6" />
        </Button>
      )}
    </div>
  )
}
