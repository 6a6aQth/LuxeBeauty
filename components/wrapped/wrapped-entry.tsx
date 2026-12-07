"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { RotateCcw, Sparkles } from "lucide-react"
import { objects } from "@/lib/wrapped/assets"

const STORAGE_KEY = "lauryn-wrapped-progress-v1"

interface WrappedStatus {
  enabled: boolean
  signedIn: boolean
  eligible: boolean
  blocked: boolean
}

export function WrappedGuestTeaser({ fullPage = false }: { fullPage?: boolean }) {
  const bottle = objects.polishBottle.chrome
  const lamp = objects.curingLamp.faux

  return (
    <section
      aria-label="Lauryn Beauty Studio Wrapped"
      className={`relative overflow-hidden rounded-3xl border border-stone-800 bg-gradient-to-br from-[#09090c] via-[#121218] to-[#1a1016] p-7 text-white shadow-xl sm:p-10 ${
        fullPage ? "mx-auto my-12 max-w-xl" : "mx-auto my-8 max-w-5xl"
      }`}
    >
      {bottle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-4 h-32 w-32 opacity-70 sm:h-40 sm:w-40"
          style={{ transform: "rotate(-14deg)" }}
        >
          <Image src={bottle.src} alt="" fill sizes="160px" className="object-contain" />
        </div>
      )}
      {lamp && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 right-16 h-28 w-28 opacity-65 sm:h-36 sm:w-36"
          style={{ transform: "rotate(12deg)" }}
        >
          <Image src={lamp.src} alt="" fill sizes="144px" className="object-contain" />
        </div>
      )}

      <div className="relative z-10 max-w-lg">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#f472b6]">
          LAURYN LUXE · YEARS SO FAR
        </p>
        <h2 className="mt-3 font-serif text-3xl leading-tight text-white sm:text-4xl">
          Sign in to see your Beauty Studio Wrapped
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">
          Your years with Lauryn, beautifully wrapped.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/sign-in?redirect=/wrapped"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition-transform active:scale-[0.97]"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up?redirect=/wrapped"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Create account
          </Link>
        </div>
      </div>
    </section>
  )
}

export function WrappedEntryCard({
  showGuestTeaser = false,
}: {
  showGuestTeaser?: boolean
}) {
  const [status, setStatus] = useState<WrappedStatus | null>(null)
  const [hasSavedProgress, setHasSavedProgress] = useState(false)

  useEffect(() => {
    let active = true
    fetch("/api/wrapped/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WrappedStatus | null) => {
        if (active && data) setStatus(data)
      })
      .catch(() => {})

    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { index?: number }
        if (typeof parsed.index === "number" && parsed.index > 0) {
          setHasSavedProgress(true)
        }
      }
    } catch {}

    return () => {
      active = false
    }
  }, [])

  if (!status || !status.enabled || status.blocked) return null

  if (!status.signedIn) {
    return showGuestTeaser ? <WrappedGuestTeaser /> : null
  }

  if (!status.eligible) {
    return (
      <section
        aria-label="Lauryn Beauty Studio Wrapped"
        className="mx-auto my-6 max-w-5xl rounded-3xl border border-stone-200 bg-gradient-to-r from-stone-100 via-white to-pink-50 p-6 shadow-sm"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#e91e63]">
          LAURYN WRAPPED
        </p>
        <h2 className="mt-2 font-serif text-2xl text-stone-900">
          Your Wrapped starts with your first appointment
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Once you&apos;ve visited us, your personal story will be waiting right here.
        </p>
        <Link
          href="/booking"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-black px-5 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
        >
          Book an appointment
        </Link>
      </section>
    )
  }

  return (
    <section
      aria-label="Lauryn Beauty Studio Wrapped"
      className="relative mx-auto my-6 max-w-5xl overflow-hidden rounded-3xl border border-stone-800 bg-gradient-to-br from-[#09090c] via-[#131318] to-[#260b16] p-6 text-white shadow-xl sm:p-8"
    >
      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#f472b6]">
            LAURYN LUXE · YEARS SO FAR
          </p>
          <h2 className="mt-2 font-serif text-2xl text-white sm:text-3xl">
            Your Lauryn Wrapped is ready
          </h2>
          <p className="mt-1 text-sm text-stone-300">
            Revisit every appointment, signature service, and glow moment.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/wrapped"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black shadow-md transition-transform active:scale-[0.97]"
          >
            <Sparkles className="h-4 w-4 text-[#e91e63]" />
            {hasSavedProgress ? "Resume" : "Open Wrapped"}
          </Link>

          {hasSavedProgress && (
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem(STORAGE_KEY)
                } catch {}
                window.location.href = "/wrapped"
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay from start
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
