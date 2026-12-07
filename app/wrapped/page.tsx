"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LuxuryMark } from "@/components/luxury-mark"
import { WrappedGuestTeaser } from "@/components/wrapped/wrapped-entry"
import { WrappedPlayer } from "@/components/wrapped/wrapped-player"
import type { WrappedPayload } from "@/lib/wrapped/types"

type PageState =
  | { kind: "loading" }
  | { kind: "disabled" }
  | { kind: "guest" }
  | { kind: "empty" }
  | { kind: "error" }
  | { kind: "ready"; payload: WrappedPayload }

export default function WrappedPage() {
  const router = useRouter()
  const [state, setState] = useState<PageState>({ kind: "loading" })

  const load = useCallback(async () => {
    setState({ kind: "loading" })
    try {
      const statusRes = await fetch("/api/wrapped/status", { cache: "no-store" })
      if (!statusRes.ok) {
        setState({ kind: "error" })
        return
      }
      const status = (await statusRes.json()) as {
        enabled: boolean
        signedIn: boolean
        eligible: boolean
        blocked: boolean
      }

      if (!status.enabled) {
        setState({ kind: "disabled" })
        return
      }
      if (status.blocked) {
        router.replace("/blocked")
        return
      }
      if (!status.signedIn) {
        setState({ kind: "guest" })
        return
      }
      if (!status.eligible) {
        setState({ kind: "empty" })
        return
      }

      const res = await fetch("/api/wrapped", { cache: "no-store" })
      if (res.status === 401) {
        setState({ kind: "guest" })
        return
      }
      if (res.status === 403) {
        router.replace("/blocked")
        return
      }
      if (res.status === 404) {
        setState({ kind: "disabled" })
        return
      }
      if (!res.ok) {
        setState({ kind: "error" })
        return
      }
      const payload = (await res.json()) as WrappedPayload
      if (payload.stats.appointmentCount === 0 || payload.slides.length === 0) {
        setState({ kind: "empty" })
        return
      }
      setState({ kind: "ready", payload })
    } catch {
      setState({ kind: "error" })
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  if (state.kind === "loading") {
    return <LuxuryMark variant="page" label="Unwrapping your years" />
  }

  if (state.kind === "ready") {
    return <WrappedPlayer payload={state.payload} />
  }

  if (state.kind === "guest") {
    return (
      <main className="min-h-[75vh] bg-black px-4 py-12 text-white">
        <WrappedGuestTeaser fullPage />
      </main>
    )
  }

  if (state.kind === "empty") {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-black px-6 py-16 text-white">
        <div className="max-w-md text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#f472b6]">LAURYN WRAPPED</p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
            Your Wrapped starts with your first appointment
          </h1>
          <p className="mt-3 text-sm text-stone-300">
            Book your next beauty moment in Blantyre and come back here anytime to unwrap your story.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/booking"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#e91e63] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Book an appointment
            </Link>
            <Link
              href="/account"
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/25 px-6 py-2.5 text-sm font-medium text-white"
            >
              Back to account
            </Link>
          </div>
        </div>
      </main>
    )
  }

  if (state.kind === "disabled") {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-black px-6 py-16 text-white">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-3xl">Lauryn Wrapped is tucked away</h1>
          <p className="mt-3 text-sm text-stone-400">
            Check back soon for your studio recap.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black"
          >
            Return home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-black px-6 py-16 text-white">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-3xl">We couldn&apos;t unwrap your story just now</h1>
        <p className="mt-3 text-sm text-stone-400">
          Please check your connection and try again.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={load}
            className="inline-flex min-h-[44px] items-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black"
          >
            Retry
          </button>
          <Link
            href="/account"
            className="inline-flex min-h-[44px] items-center rounded-full border border-white/25 px-6 py-2.5 text-sm font-medium text-white"
          >
            Back to account
          </Link>
        </div>
      </div>
    </main>
  )
}
