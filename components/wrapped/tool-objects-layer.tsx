"use client"

import { useState, type CSSProperties } from "react"
import Image from "next/image"
import { getSlideTools } from "@/lib/wrapped/assets"
import type { SlideKey, SlideTone } from "@/lib/wrapped/types"

const POSITIONS: Record<number, { className: string; rot: string; size: number }[]> = {
  0: [
    { className: "-right-8 top-14 z-10", rot: "-14deg", size: 150 },
    { className: "-left-10 bottom-20 z-0", rot: "18deg", size: 170 },
    { className: "right-4 bottom-10 z-20", rot: "8deg", size: 112 },
  ],
  1: [
    { className: "-left-8 top-16 z-10", rot: "16deg", size: 156 },
    { className: "-right-10 bottom-24 z-0", rot: "-18deg", size: 168 },
    { className: "left-6 bottom-12 z-20", rot: "-6deg", size: 108 },
  ],
  2: [
    { className: "right-2 top-12 z-0", rot: "12deg", size: 136 },
    { className: "-left-10 top-1/2 z-10", rot: "-12deg", size: 160 },
    { className: "-right-6 bottom-14 z-20", rot: "20deg", size: 132 },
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

  // On low-end / Save-Data, cap at 2 floating objects
  const visibleTools = minimalEffects ? tools.slice(0, 2) : tools

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {visibleTools.map((tool, i) => {
        if (failedSrcs[tool.src]) return null
        const pos = layout[i % layout.length]
        const parallaxX = minimalEffects ? 0 : tilt.x * (i === 0 ? 10 : -8)
        const parallaxY = minimalEffects ? 0 : tilt.y * (i === 0 ? 8 : -6)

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
                filter: "drop-shadow(0 18px 28px rgba(0, 0, 0, 0.34))",
              } as CSSProperties
            }
          >
            <Image
              src={tool.src}
              alt=""
              fill
              sizes="180px"
              className="object-contain opacity-90"
              onError={() => setFailedSrcs((prev) => ({ ...prev, [tool.src]: true }))}
            />
          </div>
        )
      })}
    </div>
  )
}
