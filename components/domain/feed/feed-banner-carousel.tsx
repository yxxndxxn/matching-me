"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"

import dogCharacterCrop from "@/app/assets/dog_charactor_crop.png"
import dogSit from "@/app/assets/dog_sit.png"
import dogExcited from "@/app/assets/dog_excited.png"

/** 배너 캐러셀 슬라이드: 슬라이드마다 이미지·제목·설명 지정 */
export const BANNER_SLIDES = [
  {
    image: dogCharacterCrop,
    imageAlt: "매칭미 마스코트",
    title: "매칭미?",
    shortDesc: "남도학숙생을 위한 룸메이트 매칭 플랫폼. 나와 꼭 맞는 룸메이트를 만나보세요!",
    longDesc: "남도학숙생을 위한 룸메이트 매칭 플랫폼입니다. 매칭미가 나와 잘 맞는 룸메이트를 찾는 걸 도와줄게요!",
  },
  {
    image: dogSit,
    imageAlt: "매칭미 마스코트 (AI 추천)",
    title: "AI 추천",
    shortDesc: "나와 잘 맞는 룸메이트를 AI가 매칭 점수로 추천해 드려요!",
    longDesc: "AI 추천 탭에서 매칭 점수가 높은 순으로 룸메이트 후보를 확인해 보세요!",
  },
  {
    image: dogExcited,
    imageAlt: "매칭미 마스코트 (찜하기)",
    title: "찜하기 & 연락처",
    shortDesc: "마음에 드는 후보는 찜하고, 연락처를 공개받을 수 있어요!",
    longDesc: "찜해 두었다가 연락처 공개를 요청하면 하루 3회까지 연락처를 확인할 수 있어요!",
  },
] as const

const AUTO_PLAY_INTERVAL_MS = 4000

export function FeedBannerCarousel() {
  const [bannerApi, setBannerApi] = useState<CarouselApi | null>(null)
  const [bannerIndex, setBannerIndex] = useState(0)

  useEffect(() => {
    if (!bannerApi) return
    setBannerIndex(bannerApi.selectedScrollSnap())
    const onSelect = () => setBannerIndex(bannerApi.selectedScrollSnap())
    bannerApi.on("select", onSelect)
    return () => {
      bannerApi.off("select", onSelect)
    }
  }, [bannerApi])

  useEffect(() => {
    if (!bannerApi) return
    const interval = setInterval(() => {
      bannerApi.scrollNext()
    }, AUTO_PLAY_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [bannerApi])

  return (
    <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background px-4 sm:px-6 pt-14 lg:pt-8 overflow-hidden">
      <Carousel
        setApi={setBannerApi}
        opts={{ loop: true, align: "start" }}
        className="max-w-2xl mx-auto lg:max-w-4xl"
      >
        <CarouselContent className="-ml-0">
          {BANNER_SLIDES.map((slide, index) => (
            <CarouselItem key={index} className="pl-0 basis-full">
              <div className="lg:hidden flex items-center gap-4">
                <div className="shrink-0 w-20 h-24 relative overflow-hidden rounded-b-lg bg-transparent">
                  <Image
                    src={slide.image}
                    alt={slide.imageAlt}
                    fill
                    sizes="80px"
                    className="object-contain object-center"
                    priority={index === 0}
                  />
                </div>
                <div className="min-w-0 flex-1 mb-2">
                  <h1 className="text-2xl font-bold text-foreground tracking-tight">{slide.title}</h1>
                  <p className="text-sm text-muted-foreground my-1.5">{slide.shortDesc}</p>
                </div>
              </div>
              <div className="hidden lg:flex items-center gap-6">
                <div className="shrink-0 w-28 h-28 relative overflow-hidden rounded-b-lg bg-transparent">
                  <Image
                    src={slide.image}
                    alt={slide.imageAlt}
                    fill
                    sizes="112px"
                    className="object-contain object-center"
                    priority={index === 0}
                  />
                </div>
                <div className="min-w-0">
                  <h1 className="text-2xl font-bold text-foreground tracking-tight">{slide.title}</h1>
                  <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{slide.longDesc}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="flex justify-center gap-1 pt-1.5 pb-1" role="tablist" aria-label="배너 슬라이드">
          {BANNER_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={bannerIndex === i}
              aria-label={`${i + 1}번째 배너`}
              onClick={() => bannerApi?.scrollTo(i)}
              className={`size-1.5 rounded-full transition-colors ${
                bannerIndex === i ? "bg-primary scale-110" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              }`}
            />
          ))}
        </div>
      </Carousel>
    </div>
  )
}
