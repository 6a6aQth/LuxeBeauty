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

  const isLight = tone === "silver"

  return (
    <section
      role="region"
      aria-roledescription="slide"
      aria-label={`Slide ${slideIndex + 1} of ${totalSlides}`}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden px-6 pb-14 pt-20 ${toneClass}`}
    >
      {/* Editorial aurora glow orbs to fill negative space */}
      {!minimalEffects && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="wrapped-aurora-orb absolute -left-24 top-1/4 h-72 w-72 rounded-full blur-3xl"
            style={{
              background:
                tone === "silver"
                  ? "radial-gradient(circle, rgba(233,30,99,0.22) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(244,114,182,0.24) 0%, transparent 70%)",
            }}
          />
          <div
            className="wrapped-aurora-orb absolute -right-24 bottom-1/4 h-80 w-80 rounded-full blur-3xl"
            style={{
              animationDelay: "-4s",
              background:
                tone === "pink"
                  ? "radial-gradient(circle, rgba(5,5,7,0.45) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(207,211,220,0.22) 0%, transparent 70%)",
            }}
          />
        </div>
      )}

      {/* Editorial geometric framing rings */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className={`h-[82%] w-[88%] rounded-[3rem] border ${
            isLight ? "border-black/[0.07]" : "border-white/[0.08]"
          }`}
        />
      </div>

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
