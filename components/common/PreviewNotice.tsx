"use client"

// 미리보기 모드 안내: 진입 시 다이얼로그(세션당 1회) + 상단 상시 배지

import { useEffect, useState } from "react"
import { Eye } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const STORAGE_KEY = "preview-notice-dismissed"

export function PreviewNotice() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(STORAGE_KEY)) setOpen(true)
    } catch {
      setOpen(true)
    }
  }, [])

  const dismiss = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1")
    } catch {
      // sessionStorage 사용 불가 환경에서는 다이얼로그만 닫는다
    }
    setOpen(false)
  }

  return (
    <>
      <div
        className="fixed top-3 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/90 text-white text-xs font-semibold shadow-lg backdrop-blur-sm pointer-events-none"
        role="status"
      >
        <Eye className="size-3.5" aria-hidden />
        미리보기 모드 — 예시 화면입니다
      </div>

      <AlertDialog open={open} onOpenChange={(o) => { if (!o) dismiss() }}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>지금은 서비스 준비 중이에요</AlertDialogTitle>
            <AlertDialogDescription>
              매칭미?는 현재 운영 기간이 아니에요. 다음 운영 시즌에 다시 열릴 예정입니다.
              <br />
              <br />
              지금 보이는 화면은 <span className="font-medium text-foreground">확인용 미리보기</span>로,
              예시 프로필이 표시되며 로그인·찜하기·연락처 공개 기능은 사용할 수 없어요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={dismiss}>둘러보기</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
