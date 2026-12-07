"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, FileText, Pause, Play, X } from "lucide-react"
import { preloadUrlsForSlide, WRAPPED_MEDIA } from "@/lib/wrapped/assets"
import { slideTransitionVariants, useWrappedMotionPreferences } from "@/lib/wrapped/motion"
import type { WrappedPayload } from "@/lib/wrapped/types"
import { WrappedSlideRenderer } from "./slides"
import { ShareSheet, type ShareCardKind } from "./share-sheet"
import { TextVersionModal } from "./text-version-modal"
import "./wrapped.css"

const STORAGE_KEY = "lauryn-wrapped-progress-v1"
const AUTO_ADVANCE_MS = 18000

export function WrappedPlayer({
  payload,
  exitHref = "/account",
}: {
  payload: WrappedPayload
  exitHref?: string
}) {
  const router = useRouter()
  const { minimalEffects } = useWrappedMotionPreferences()

  const [hiddenInspiration, setHiddenInspiration] = useState(false)
  const slides = hiddenInspiration
    ? payload.slides.filter((s) => s.key !== "inspiration")
    : payload.slides

  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [userPaused, setUserPaused] = useState(false)
  const [holdPaused, setHoldPaused] = useState(false)
  const [textOpen, setTextOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [shareInitialCard, setShareInitialCard] = useState<ShareCardKind>("summary")
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [easterShower, setEasterShower] = useState(false)

  const swipeStartX = useRef<number | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const logoHoldTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentSlide = slides[Math.min(index, Math.max(0, slides.length - 1))]
  const isPaused = userPaused || holdPaused || textOpen || shareOpen

  // Restore saved index from localStorage (try/catch for private browsing)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as { index?: number; count?: number }
      if (
        typeof parsed.index === "number" &&
        parsed.index > 0 &&
        parsed.index < slides.length &&
        parsed.count === payload.stats.appointmentCount
      ) {
        setIndex(parsed.index)
      }
    } catch {}
  }, [slides.length, payload.stats.appointmentCount])

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ index, count: payload.stats.appointmentCount }),
      )
    } catch {}
  }, [index, payload.stats.appointmentCount])

  const goNext = useCallback(() => {
    setDirection(1)
    setIndex((prev) => (prev < slides.length - 1 ? prev + 1 : prev))
  }, [slides.length])

  const goPrev = useCallback(() => {
    setDirection(-1)
    setIndex((prev) => (prev > 0 ? prev - 1 : 0))
  }, [])

  const handleReplay = useCallback(() => {
    setDirection(-1)
    setIndex(0)
  }, [])

  const handleExit = useCallback(() => {
    router.push(exitHref)
  }, [router, exitHref])

  // Auto-advance timer
  useEffect(() => {
    if (!currentSlide || !currentSlide.autoAdvance || isPaused || minimalEffects) return
    if (index >= slides.length - 1) return
    const timer = setTimeout(() => {
      goNext()
    }, AUTO_ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [currentSlide, isPaused, minimalEffects, index, slides.length, goNext])

  // Preload current + next slide assets
  useEffect(() => {
    if (!currentSlide) return
    const nextSlide = slides[index + 1]
    const urls = [
      ...preloadUrlsForSlide(currentSlide.key, currentSlide.tone, payload.stats.favouriteService),
      ...(nextSlide
        ? preloadUrlsForSlide(nextSlide.key, nextSlide.tone, payload.stats.favouriteService)
        : []),
    ]
    urls.forEach((src) => {
      const img = new window.Image()
      img.src = src
    })
  }, [index, currentSlide, slides, payload.stats.favouriteService])

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (textOpen || shareOpen) {
        if (e.key === "Escape") {
          setTextOpen(false)
          setShareOpen(false)
        }
        return
      }
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault()
        goNext()
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        goPrev()
      } else if (e.key === "Escape") {
        e.preventDefault()
        handleExit()
      } else if (e.key.toLowerCase() === "p") {
        e.preventDefault()
        setUserPaused((p) => !p)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [textOpen, shareOpen, goNext, goPrev, handleExit])

  if (!currentSlide) return null

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (holdPaused) return
    const rect = e.currentTarget.getBoundingClientRect()
    const relX = (e.clientX - rect.left) / rect.width
    if (relX < 0.33) {
      goPrev()
    } else {
      goNext()
    }
  }

  return (
    <div className="wrapped-root fixed inset-0 z-50 flex items-center justify-center bg-black">
      {/* Desktop blurred ambient backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 hidden opacity-35 blur-3xl lg:block ${
          currentSlide.tone === "black"
            ? "wrapped-tone-black"
            : currentSlide.tone === "silver"
              ? "wrapped-tone-silver"
              : "wrapped-tone-pink"
        }`}
      />

      {/* Desktop external Prev arrow */}
      <button
        type="button"
        onClick={goPrev}
        disabled={index === 0}
        aria-label="Previous slide"
        className="mr-6 hidden h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-25 lg:flex"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* 9:16 Stage */}
      <div
        className="relative h-[100dvh] w-full overflow-hidden lg:h-[min(96dvh,920px)] lg:w-[min(54dvh,518px)] lg:rounded-[2rem] lg:border lg:border-white/15 lg:shadow-2xl"
        onClick={handleStageTap}
        onPointerMove={(e) => {
          if (minimalEffects || isPaused) return
          const rect = e.currentTarget.getBoundingClientRect()
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
          setTilt({ x: nx, y: ny })
        }}
        onPointerDown={(e) => {
          swipeStartX.current = e.clientX
          holdTimer.current = setTimeout(() => setHoldPaused(true), 180)
        }}
        onPointerUp={(e) => {
          if (holdTimer.current) clearTimeout(holdTimer.current)
          if (holdPaused) {
            setHoldPaused(false)
            return
          }
          if (swipeStartX.current !== null) {
            const dx = e.clientX - swipeStartX.current
            if (Math.abs(dx) > 48) {
              if (dx < 0) goNext()
              else goPrev()
            }
          }
          swipeStartX.current = null
        }}
        onPointerCancel={() => {
          if (holdTimer.current) clearTimeout(holdTimer.current)
          setHoldPaused(false)
          swipeStartX.current = null
        }}
      >
        {/* Top bar */}
        <header
          className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 pb-2 pt-[max(0.85rem,env(safe-area-inset-top))]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleExit}
            aria-label="Close Wrapped"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Framed Llogo.png (accounts for full background) + long-press easter egg */}
          <button
            type="button"
            aria-label="Lauryn Luxe Beauty Studio"
            onPointerDown={() => {
              logoHoldTimer.current = setTimeout(() => {
                setEasterShower(true)
                setTimeout(() => setEasterShower(false), 1800)
              }, 600)
            }}
            onPointerUp={() => {
              if (logoHoldTimer.current) clearTimeout(logoHoldTimer.current)
            }}
            className="relative h-10 w-10 overflow-hidden rounded-full border border-white/30 bg-black shadow-md"
          >
            <Image
              src={WRAPPED_MEDIA.logo}
              alt="Lauryn Luxe"
              fill
              sizes="40px"
              className="object-cover"
            />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={isPaused ? "Play" : "Pause"}
              aria-pressed={isPaused}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setTextOpen(true)}
              aria-label="View as text"
              className="flex h-11 items-center gap-1.5 rounded-full border border-white/25 bg-black/40 px-3.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/60"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Text</span>
            </button>
          </div>
        </header>

        {/* Active slide */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide.key}
            custom={direction}
            variants={minimalEffects ? undefined : slideTransitionVariants}
            initial={minimalEffects ? { opacity: 0 } : "enter"}
            animate={minimalEffects ? { opacity: 1 } : "center"}
            exit={minimalEffects ? { opacity: 0 } : "exit"}
            className="h-full w-full"
          >
            <WrappedSlideRenderer
              slide={currentSlide}
              slideIndex={index}
              totalSlides={slides.length}
              payload={payload}
              paused={isPaused}
              minimalEffects={minimalEffects}
              tilt={tilt}
              onNext={goNext}
              onReplay={handleReplay}
              onOpenShare={(card = "summary") => {
                setShareInitialCard(card)
                setShareOpen(true)
              }}
              onInspirationExhausted={() => setHiddenInspiration(true)}
            />
          </motion.div>
        </AnimatePresence>

        {/* Polite live region for screen readers */}
        <div className="sr-only" aria-live="polite">
          Slide {index + 1} of {slides.length}: {currentSlide.key}
        </div>

        {/* Easter egg shimmer */}
        {easterShower && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-[1px]"
          >
            <p
              className="text-5xl text-[#f472b6] drop-shadow-xl"
              style={{ fontFamily: '"Great Vibes", cursive' }}
            >
              Lauryn Luxe ✨
            </p>
          </div>
        )}

        {/* Segmented bottom progress bar */}
        <div
          className="absolute inset-x-0 bottom-0 z-30 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))]"
          onClick={(e) => e.stopPropagation()}
        >
          {index > 0 && index < slides.length - 1 && (
            <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.26em] text-stone-400/80">
              Tap right to continue
            </p>
          )}
          <div className="flex gap-1" role="progressbar" aria-valuenow={index + 1} aria-valuemax={slides.length}>
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => {
                  setDirection(i >= index ? 1 : -1)
                  setIndex(i)
                }}
                className="group flex flex-1 items-center py-2"
              >
                <span
                  className={`block h-1 w-full rounded-full transition-colors ${
                    i <= index ? "bg-[#e91e63]" : "bg-stone-600/60 group-hover:bg-stone-400"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop external Next arrow */}
      <button
        type="button"
        onClick={goNext}
        disabled={index >= slides.length - 1}
        aria-label="Next slide"
        className="ml-6 hidden h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-25 lg:flex"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <TextVersionModal open={textOpen} onClose={() => setTextOpen(false)} payload={payload} />
      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={payload}
        initialCard={shareInitialCard}
      />
    </div>
  )
}
