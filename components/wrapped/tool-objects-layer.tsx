"use client"

import { useState, type CSSProperties } from "react"
import Image from "next/image"
import { getSlideTools } from "@/lib/wrapped/assets"
import type { SlideKey, SlideTone } from "@/lib/wrapped/types"

const POSITIONS: Record<number, { className: string; rot: string; size: number }[]> = {
  0: [
    { className: "-right-10 top-12 z-10", rot: "-14deg", size: 225 },
    { className: "-left-12 bottom-16 z-10", rot: "16deg", size: 245 },
    { className: "right-4 bottom-8 z-20", rot: "8deg", size: 155 },
  ],
  1: [
    { className: "-left-10 top-14 z-10", rot: "14deg", size: 230 },
    { className: "-right-12 bottom-16 z-10", rot: "-16deg", size: 240 },
    { className: "left-6 bottom-8 z-20", rot: "-8deg", size: 150 },
  ],
  2: [
    { className: "right-0 top-12 z-10", rot: "12deg", size: 210 },
    { className: "-left-12 top-1/3 z-0", rot: "-12deg", size: 225 },
    { className: "-right-8 bottom-12 z-20", rot: "18deg", size: 205 },
  ],
}

export function ToolObjectsLayer({
  slideKey,
  tone,
  slideIndex,
  favourite,
  paused,
  minimalEffects,
  tilt,
}: {
  slideKey: SlideKey
  tone: SlideTone
  slideIndex: number
  favourite?: { name: string; category: string } | null
  paused: boolean
  minimalEffects: boolean
  tilt: { x: number; y: number }
}) {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({})
  const tools = getSlideTools(slideKey, tone, favourite)
  const layout = POSITIONS[slideIndex % 3] ?? POSITIONS[0]

  const visibleTools = minimalEffects ? tools.slice(0, 2) : tools

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {visibleTools.map((tool, i) => {
        if (failedSrcs[tool.src]) return null
        const pos = layout[i % layout.length]
        const parallaxX = minimalEffects ? 0 : tilt.x * (i === 0 ? 12 : -10)
        const parallaxY = minimalEffects ? 0 : tilt.y * (i === 0 ? 10 : -8)

        return (
          <div
            key={`${slideKey}-${tool.src}`}
            className={`absolute select-none ${pos.className} ${
              minimalEffects || paused ? "" : "wrapped-float-slow"
            }`}
            style={
              {
                "--tool-rot": pos.rot,
                width: tool.landscape ? pos.size * 1.25 : pos.size,
                height: pos.size,
                transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0) rotate(${pos.rot})`,
                filter: "drop-shadow(0 22px 34px rgba(0, 0, 0, 0.42))",
              } as CSSProperties
            }
          >
            <Image
              src={tool.src}
              alt=""
              fill
              sizes="260px"
              className="object-contain opacity-95"
              onError={() => setFailedSrcs((prev) => ({ ...prev, [tool.src]: true }))}
            />
          </div>
        )
      })}
    </div>
  )
}
