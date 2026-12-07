"use client"

import { X } from "lucide-react"
import type { WrappedPayload } from "@/lib/wrapped/types"

export function TextVersionModal({
  open,
  onClose,
  payload,
}: {
  open: boolean
  onClose: () => void
  payload: WrappedPayload
}) {
  if (!open) return null
  const { stats } = payload

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wrapped-text-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-700 bg-[#0b0b0f] p-6 text-stone-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <h2 id="wrapped-text-title" className="font-serif text-2xl text-white">
            Your Lauryn Wrapped (Text Version)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close text version"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
              Overview
            </h3>
            <p className="mt-1 text-base text-white">
              Welcome back, {payload.firstName}. Since {stats.sinceMonthYear}, you&apos;ve had{" "}
              <strong>{stats.appointmentCount}</strong>{" "}
              {stats.appointmentCount === 1 ? "appointment" : "appointments"} ({stats.yearsLabel}).
            </p>
            <p className="mt-1 text-stone-300">
              It all began on {stats.firstDateLabel} with {stats.firstServicesLabel}.
              {stats.latestDateLabel ? ` Most recently: ${stats.latestDateLabel}.` : ""}
            </p>
          </section>

          {stats.yearChapters.length >= 2 && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                By Calendar Year
              </h3>
              <ul className="mt-2 space-y-1.5 text-stone-200">
                {stats.yearChapters.map((y) => (
                  <li key={y.year}>
                    <strong>{y.year}:</strong> {y.count}{" "}
                    {y.count === 1 ? "appointment" : "appointments"}
                    {y.favouriteService ? ` · Top: ${y.favouriteService}` : ""}
                    {y.busiestMonth ? ` · Busiest: ${y.busiestMonth}` : ""}
                  </li>
                ))}
              </ul>
              {stats.yearComparisonNote && (
                <p className="mt-1 text-stone-300">{stats.yearComparisonNote}</p>
              )}
            </section>
          )}

          {stats.favouriteService && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Favourite Service
              </h3>
              <p className="mt-1 text-stone-200">
                <strong>{stats.favouriteService.name}</strong> — {stats.favouriteService.subline}
              </p>
            </section>
          )}

          {stats.lineup && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Top Line-Up ({stats.lineup.distinctCount} distinct services tried)
              </h3>
              <ol className="mt-2 list-inside list-decimal space-y-1 text-stone-200">
                {stats.lineup.top.map((s) => (
                  <li key={s.id}>
                    {s.name} ({s.count}×)
                  </li>
                ))}
              </ol>
            </section>
          )}

          {stats.hours && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Time Together
              </h3>
              <p className="mt-1 text-stone-200">
                You&apos;ve spent <strong>{stats.hours.formatted}</strong> of pure luxury with us.
              </p>
            </section>
          )}

          {stats.favouriteMonth && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Favourite Month to Glow
              </h3>
              <p className="mt-1 text-stone-200">
                <strong>{stats.favouriteMonth.leaderName}</strong>
              </p>
            </section>
          )}

          {stats.glowHour && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Glow Hour
              </h3>
              <p className="mt-1 text-stone-200">
                {stats.glowHour.weekday}, {stats.glowHour.timeSlot}
              </p>
            </section>
          )}

          {stats.rhythm && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Rhythm
              </h3>
              <p className="mt-1 text-stone-200">
                You come back about every <strong>{stats.rhythm.label}</strong>.
              </p>
            </section>
          )}

          {stats.inspirationPhotos.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Inspiration Board
              </h3>
              <p className="mt-1 text-stone-200">
                You brought us {stats.inspirationPhotos.length} inspiration{" "}
                {stats.inspirationPhotos.length === 1 ? "photo" : "photos"}.
              </p>
            </section>
          )}

          {stats.oopsCount >= 1 && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                A Small Confession
              </h3>
              <p className="mt-1 text-stone-200">
                Booking didn&apos;t always go to plan, {stats.oopsCount}{" "}
                {stats.oopsCount === 1 ? "time" : "times"}. Sorry about that — thank you for your
                patience and for coming back.
              </p>
            </section>
          )}

          {stats.investedMwk !== null && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Invested (Private)
              </h3>
              <p className="mt-1 text-stone-200">
                MWK {stats.investedMwk.toLocaleString("en-US")} invested in yourself.
              </p>
            </section>
          )}

          {stats.persona && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
                Your Glow Title
              </h3>
              <p className="mt-1 text-stone-200">
                <strong>{stats.persona.title}</strong> — {stats.persona.reason}
              </p>
            </section>
          )}

          <p className="border-t border-stone-800 pt-4 text-xs text-stone-400">
            Data up to {payload.upToDateLabel} (Africa/Blantyre).
          </p>
        </div>
      </div>
    </div>
  )
}
