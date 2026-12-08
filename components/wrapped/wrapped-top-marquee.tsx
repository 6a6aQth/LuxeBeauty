"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface WrappedStatus {
  enabled: boolean
  signedIn: boolean
  eligible: boolean
  blocked: boolean
}

export function WrappedTopMarquee() {
  const pathname = usePathname()
  const [status, setStatus] = useState<WrappedStatus | null>(null)

  useEffect(() => {
    let active = true
    fetch("/api/wrapped/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WrappedStatus | null) => {
        if (active && data) setStatus(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [pathname])

  if (
    !status ||
    !status.enabled ||
    status.blocked ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/wrapped")
  ) {
    return null
  }

  const message =
    status.signedIn && status.eligible
      ? "YOUR LAURYN WRAPPED IS READY · TAP TO UNWRAP YOUR YEARS SO FAR"
      : status.signedIn
        ? "LAURYN BEAUTY STUDIO WRAPPED · YOUR STORY STARTS WITH YOUR NEXT APPOINTMENT"
        : "LAURYN BEAUTY STUDIO WRAPPED · SIGN IN TO UNWRAP YOUR YEARS SO FAR"

  const href = status.signedIn ? "/wrapped" : "/sign-in?redirect=/wrapped"

  return (
    <div className="relative z-40 w-full overflow-hidden border-b border-stone-800 bg-[#050507] text-white">
      <style>{`
        @keyframes lauryn-ticker {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .lauryn-ticker-track {
          display: flex;
          width: max-content;
          animation: lauryn-ticker 24s linear infinite;
        }
        .lauryn-ticker-wrap:hover .lauryn-ticker-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .lauryn-ticker-track {
            animation: none !important;
          }
        }
      `}</style>

      <Link
        href={href}
        aria-label={message}
        className="lauryn-ticker-wrap block py-2 text-[11px] font-medium uppercase tracking-[0.26em] text-stone-200 transition-colors hover:text-white"
      >
        <div className="lauryn-ticker-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={dup === 1}>
              <span className="text-[#f472b6]">✦</span>
              <span>{message}</span>
              <span className="text-[#f472b6]">✦</span>
              <span className="text-stone-400">LAURYN LUXE · BLANTYRE</span>
              <span className="text-[#f472b6]">✦</span>
              <span>{message}</span>
              <span className="text-[#f472b6]">✦</span>
              <span className="text-stone-400">ESTD 2022</span>
            </div>
          ))}
        </div>
      </Link>
    </div>
  )
}
