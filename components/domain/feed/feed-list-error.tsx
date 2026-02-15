"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FeedListErrorProps {
  onRetry: () => void
}

export function FeedListError({ onRetry }: FeedListErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="size-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
        <AlertCircle className="size-10 text-destructive" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">피드를 불러오지 못했어요</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-[320px] leading-relaxed">
        네트워크나 일시적인 오류일 수 있어요. 아래 버튼으로 다시 시도해 보세요.
      </p>
      <Button onClick={onRetry} variant="secondary" className="rounded-full px-6" size="lg">
        <RefreshCw className="size-4 mr-2" />
        다시 시도
      </Button>
    </div>
  )
}
