"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface FeedPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

function getVisiblePageNumbers(page: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1)
  if (page <= 3) return [1, 2, 3, 4, "...", totalPages]
  if (page >= totalPages - 2)
    return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  return [1, "...", page - 1, page, page + 1, "...", totalPages]
}

export function FeedPagination({ page, totalPages, onPageChange }: FeedPaginationProps) {
  if (totalPages <= 1) return null

  const visible = getVisiblePageNumbers(page, totalPages)

  return (
    <nav
      role="navigation"
      aria-label="페이지 네비게이션"
      className="flex items-center justify-center gap-1 pt-4"
    >
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="이전 페이지"
      >
        <ChevronLeft className="size-5" />
      </Button>
      <div className="flex items-center gap-1 mx-2">
        {visible.map((p, i) =>
          p === "..." ? (
            <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={page === p ? "outline" : "ghost"}
              size="icon"
              className="size-9"
              onClick={() => onPageChange(p)}
              aria-current={page === p ? "page" : undefined}
              aria-label={`${p}페이지`}
            >
              {p}
            </Button>
          )
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="다음 페이지"
      >
        <ChevronRight className="size-5" />
      </Button>
    </nav>
  )
}
