"use client"

import type { ReactNode } from "react"
import type { SlideKey, SlideTone } from "@/lib/wrapped/types"
import { ToolObjectsLayer } from "./tool-objects-layer"

export function SlideShell({
  slideKey,
  tone,
  slideIndex,
  totalSlides,
  favourite,
  paused,
  minimalEffects,
  tilt,
  hideDefaultTools = false,
  children,
}: {
  slideKey: SlideKey
  tone: SlideTone
  slideIndex: number
  totalSlides: number
  favourite?: { name: string; category: string } | null
  paused: boolean
  minimalEffects: boolean
  tilt: { x: number; y: number }
  hideDefaultTools?: boolean
  children: ReactNode
}) {
  const toneClass =
    tone === "black"
      ? "wrapped-tone-black"
      : tone === "silver"
        ? "wrapped-tone-silver"
        : "wrapped-tone-pink"

  return (
    <section
      role="region"
      aria-roledescription="slide"
      aria-label={`Slide ${slideIndex + 1} of ${totalSlides}`}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden px-6 pb-12 pt-20 ${toneClass}`}
    >
      {/* Film grain layer */}
      {!minimalEffects && (
        <div aria-hidden="true" className="wrapped-grain pointer-events-none absolute inset-0 z-10" />
      )}

      {/* Floating beauty-tool objects */}
      {!hideDefaultTools && (
        <ToolObjectsLayer
          slideKey={slideKey}
          tone={tone}
          slideIndex={slideIndex}
          favourite={favourite}
          paused={paused}
          minimalEffects={minimalEffects}
          tilt={tilt}
        />
      )}

      {/* Foreground editorial content */}
      <div className="relative z-20 flex flex-1 flex-col justify-center">{children}</div>
    </section>
  )
}
