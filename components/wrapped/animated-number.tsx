"use client"

import { useEffect, useState } from "react"
import { useWrappedMotionPreferences } from "@/lib/wrapped/motion"

export function AnimatedNumber({
  value,
  durationMs = 900,
  format = (n: number) => n.toLocaleString("en-US"),
  className = "",
}: {
  value: number
  durationMs?: number
  format?: (n: number) => string
  className?: string
}) {
  const { reducedMotion } = useWrappedMotionPreferences()
  const [display, setDisplay] = useState(reducedMotion ? value : 0)

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(value)
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / durationMs)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(value * eased))
      if (t < 1) {
        raf = requestAnimationFrame(tick)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, durationMs, reducedMotion])

  return <span className={`tabular-nums ${className}`}>{format(display)}</span>
}
