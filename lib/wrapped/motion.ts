"use client"

import { useEffect, useState } from "react"

export const WRAPPED_EASE_OUT = [0.23, 1, 0.32, 1] as const
export const WRAPPED_EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

export const WRAPPED_DURATIONS = {
  press: 0.14,
  reveal: 0.45,
  hero: 0.72,
  slide: 0.45,
  exit: 0.28,
} as const

export const WRAPPED_STAGGER = 0.06

export const slideTransitionVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    y: direction >= 0 ? 18 : -18,
    scale: 0.97,
  }),
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: WRAPPED_DURATIONS.slide,
      ease: WRAPPED_EASE_OUT,
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    y: direction >= 0 ? -12 : 12,
    scale: 0.985,
    transition: {
      duration: WRAPPED_DURATIONS.exit,
      ease: WRAPPED_EASE_OUT,
    },
  }),
}

export const itemRevealVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.96 },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: WRAPPED_DURATIONS.reveal,
      delay: index * WRAPPED_STAGGER,
      ease: WRAPPED_EASE_OUT,
    },
  }),
}

export function useWrappedMotionPreferences(): {
  reducedMotion: boolean
  saveData: boolean
  minimalEffects: boolean
} {
  const [prefs, setPrefs] = useState({
    reducedMotion: false,
    saveData: false,
  })

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } }
    const update = () => {
      setPrefs({
        reducedMotion: mq.matches,
        saveData: Boolean(nav.connection?.saveData),
      })
    }
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  return {
    reducedMotion: prefs.reducedMotion,
    saveData: prefs.saveData,
    minimalEffects: prefs.reducedMotion || prefs.saveData,
  }
}
