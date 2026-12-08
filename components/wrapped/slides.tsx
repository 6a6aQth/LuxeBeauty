"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { ExternalLink, Lock, RotateCcw, Share2, Sparkles } from "lucide-react"
import { heroObjectForService, WRAPPED_MEDIA } from "@/lib/wrapped/assets"
import { itemRevealVariants, WRAPPED_EASE_OUT } from "@/lib/wrapped/motion"
import type { SlideDescriptor, WrappedPayload } from "@/lib/wrapped/types"
import { AnimatedNumber } from "./animated-number"
import { SlideShell } from "./slide-shell"

export interface SlideRenderProps {
  slide: SlideDescriptor
  slideIndex: number
  totalSlides: number
  payload: WrappedPayload
  paused: boolean
  minimalEffects: boolean
  tilt: { x: number; y: number }
  onNext: () => void
  onReplay: () => void
  onOpenShare: (initialCard?: "summary" | "oops") => void
  onInspirationExhausted: () => void
}

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className={`text-[11px] font-medium uppercase tracking-[0.3em] ${
        light ? "text-stone-300" : "text-stone-600"
      }`}
    >
      {children}
    </p>
  )
}

export function WrappedSlideRenderer(props: SlideRenderProps) {
  const { slide, slideIndex, totalSlides, payload, paused, minimalEffects, tilt } = props
  const { stats } = payload

  return (
    <SlideShell
      slideKey={slide.key}
      tone={slide.tone}
      slideIndex={slideIndex}
      totalSlides={totalSlides}
      favourite={stats.favouriteService}
      paused={paused}
      minimalEffects={minimalEffects}
      tilt={tilt}
      hideDefaultTools={slide.key === "oops"}
    >
      {slide.key === "intro" && <IntroSlide {...props} />}
      {slide.key === "count" && <CountSlide payload={payload} />}
      {slide.key === "began" && <BeganSlide payload={payload} />}
      {slide.key === "years" && <YearsSlide payload={payload} />}
      {slide.key === "favourite" && <FavouriteSlide payload={payload} />}
      {slide.key === "lineup" && <LineupSlide payload={payload} />}
      {slide.key === "hours" && <HoursSlide payload={payload} />}
      {slide.key === "month" && <MonthSlide payload={payload} />}
      {slide.key === "glowhour" && <GlowHourSlide payload={payload} />}
      {slide.key === "rhythm" && <RhythmSlide payload={payload} />}
      {slide.key === "inspiration" && (
        <InspirationSlide payload={payload} onExhausted={props.onInspirationExhausted} />
      )}
      {slide.key === "oops" && (
        <OopsSlide payload={payload} minimalEffects={minimalEffects} onOpenShare={props.onOpenShare} />
      )}
      {slide.key === "invested" && <InvestedSlide payload={payload} />}
      {slide.key === "persona" && <PersonaSlide payload={payload} />}
      {slide.key === "poweredby" && <PoweredBySlide />}
      {slide.key === "thanks" && (
        <ThanksSlide
          payload={payload}
          minimalEffects={minimalEffects}
          onReplay={props.onReplay}
          onOpenShare={() => props.onOpenShare("summary")}
        />
      )}
    </SlideShell>
  )
}

function IntroSlide({ payload, onNext }: SlideRenderProps) {
  const handleUnwrap = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(14)
      } catch {}
    }
    onNext()
  }

  return (
    <>
      {/* Full-bleed Opening Image with luxury dark scrim */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-6 -z-10 overflow-hidden">
        <Image
          src={WRAPPED_MEDIA.openingImage}
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 480px"
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black/95" />
      </div>

      <div className="my-auto flex flex-col items-start text-left">
        <motion.div variants={itemRevealVariants} initial="hidden" animate="visible" custom={0}>
          <Eyebrow light>ESTD 2022 · LAURYN LUXE BEAUTY STUDIO</Eyebrow>
        </motion.div>

        <motion.h1
          variants={itemRevealVariants}
          initial="hidden"
          animate="visible"
          custom={1}
          className="mt-5 font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl"
        >
          Your Lauryn
          <span
            className="mt-1 block text-6xl text-[#f472b6] sm:text-7xl"
            style={{ fontFamily: '"Great Vibes", cursive' }}
          >
            Wrapped.
          </span>
        </motion.h1>

        <motion.p
          variants={itemRevealVariants}
          initial="hidden"
          animate="visible"
          custom={2}
          className="mt-5 max-w-[28ch] text-base leading-relaxed text-stone-200"
        >
          Your years with us, beautifully wrapped.
        </motion.p>

        <motion.p
          variants={itemRevealVariants}
          initial="hidden"
          animate="visible"
          custom={3}
          className="mt-3 text-sm font-medium text-[#f472b6]"
        >
          Welcome back, {payload.firstName}.
        </motion.p>

        <motion.div
          variants={itemRevealVariants}
          initial="hidden"
          animate="visible"
          custom={4}
          className="mt-8"
        >
          <button
            type="button"
            onClick={handleUnwrap}
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-white px-7 py-3 text-sm font-semibold tracking-wide text-black shadow-lg transition-transform active:scale-[0.97]"
          >
            <Sparkles className="h-4 w-4 text-[#e91e63]" />
            Unwrap
          </button>
        </motion.div>
      </div>
    </>
  )
}

function CountSlide({ payload }: { payload: WrappedPayload }) {
  const { stats } = payload
  return (
    <div className="my-auto rounded-3xl border border-white/60 bg-white/50 p-8 shadow-xl backdrop-blur-md">
      <Eyebrow>{`Since ${stats.sinceMonthYear}, you've had`}</Eyebrow>
      <div className="mt-5 font-serif text-[6.25rem] font-semibold leading-none tracking-tight text-[#0b0b0f] sm:text-[7rem]">
        <AnimatedNumber value={stats.appointmentCount} />
      </div>
      <p className="mt-3 font-serif text-4xl text-[#0b0b0f]">
        {stats.appointmentCount === 1 ? "appointment." : "appointments."}
      </p>
      <p className="mt-6 text-lg font-medium text-[#8f0e3b]">{stats.yearsLabel}</p>
    </div>
  )
}

function BeganSlide({ payload }: { payload: WrappedPayload }) {
  const { stats } = payload
  return (
    <div className="my-auto rounded-3xl border border-white/60 bg-white/50 p-8 shadow-xl backdrop-blur-md">
      <Eyebrow>It all began on</Eyebrow>
      <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#0b0b0f] sm:text-5xl">
        {stats.firstDateLabel}
      </h2>
      <p className="mt-5 text-lg leading-relaxed text-stone-800">
        with <span className="font-semibold text-[#0b0b0f]">{stats.firstServicesLabel}</span>.
      </p>
      {stats.latestDateLabel && (
        <p className="mt-7 border-t border-black/10 pt-5 text-base text-stone-700">
          Most recently: <span className="font-semibold text-black">{stats.latestDateLabel}</span>.
        </p>
      )}
    </div>
  )
}

function YearsSlide({ payload }: { payload: WrappedPayload }) {
  const { yearChapters, yearComparisonNote } = payload.stats
  const [selectedYear, setSelectedYear] = useState(
    yearChapters[yearChapters.length - 1]?.year ?? 0,
  )
  const current = yearChapters.find((y) => y.year === selectedYear) ?? yearChapters[0]
  if (!current) return null

  return (
    <div
      className="my-auto rounded-3xl bg-white/50 p-6 backdrop-blur-md"
      onClick={(e) => e.stopPropagation()}
    >
      <Eyebrow>Time machine</Eyebrow>
      <div className="mt-4 flex flex-wrap gap-2">
        {yearChapters.map((ch) => {
          const active = ch.year === current.year
          return (
            <button
              key={ch.year}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setSelectedYear(ch.year)
              }}
              aria-pressed={active}
              className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition-transform active:scale-[0.97] ${
                active
                  ? "bg-black text-white shadow-md"
                  : "bg-white/75 text-stone-800 hover:bg-white"
              }`}
            >
              {ch.year}
            </button>
          )
        })}
      </div>

      <motion.div
        key={current.year}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: WRAPPED_EASE_OUT }}
        className="mt-6 space-y-3"
      >
        <div className="font-serif text-5xl font-semibold text-[#0b0b0f]">
          {current.count}{" "}
          <span className="text-2xl font-normal">
            {current.count === 1 ? "appointment" : "appointments"}
          </span>
        </div>
        {current.favouriteService && (
          <p className="text-base text-stone-800">
            Top pick: <span className="font-semibold text-black">{current.favouriteService}</span>
          </p>
        )}
        {current.busiestMonth && (
          <p className="text-base text-stone-800">
            Busiest month: <span className="font-semibold text-[#8f0e3b]">{current.busiestMonth}</span>
          </p>
        )}
      </motion.div>

      {yearComparisonNote && (
        <p className="mt-6 border-t border-black/10 pt-3 text-sm font-medium text-stone-800">
          {yearComparisonNote}
        </p>
      )}
    </div>
  )
}

function FavouriteSlide({ payload }: { payload: WrappedPayload }) {
  const fav = payload.stats.favouriteService
  if (!fav) return null
  const hero = heroObjectForService(fav.name, fav.category, "faux")

  return (
    <div className="my-auto rounded-3xl bg-black/30 p-7 text-white backdrop-blur-md">
      <Eyebrow light>Your favourite service</Eyebrow>
      <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
        {fav.name}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-pink-100">{fav.subline}</p>
      {hero && (
        <div className="relative mt-6 h-28 w-28">
          <Image src={hero.src} alt={hero.alt} fill sizes="112px" className="object-contain" />
        </div>
      )}
    </div>
  )
}

function LineupSlide({ payload }: { payload: WrappedPayload }) {
  const lineup = payload.stats.lineup
  if (!lineup) return null
  return (
    <div className="my-auto rounded-3xl bg-white/50 p-6 backdrop-blur-md">
      <Eyebrow>Your line-up</Eyebrow>
      <ol className="mt-4 space-y-3">
        {lineup.top.map((item, idx) => (
          <li
            key={item.id}
            className="flex items-baseline justify-between gap-3 border-b border-black/10 pb-2 last:border-b-0"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-2xl font-bold text-[#8f0e3b] tabular-nums">
                0{idx + 1}
              </span>
              <span className="text-base font-semibold text-[#0b0b0f]">{item.name}</span>
            </div>
            <span className="shrink-0 text-sm font-medium text-stone-700 tabular-nums">
              {item.count}×
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm font-medium text-stone-800">
        You&apos;ve tried {lineup.distinctCount} different services.
      </p>
    </div>
  )
}

function HoursSlide({ payload }: { payload: WrappedPayload }) {
  const hours = payload.stats.hours
  if (!hours) return null
  return (
    <div className="my-auto rounded-3xl border border-white/15 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
      <Eyebrow light>You&apos;ve spent</Eyebrow>
      <div className="mt-5 font-serif text-5xl font-semibold leading-tight text-white sm:text-6xl">
        {hours.formatted}
      </div>
      <p className="mt-5 text-lg text-stone-200">of pure luxury with us.</p>
    </div>
  )
}

function MonthSlide({ payload }: { payload: WrappedPayload }) {
  const fm = payload.stats.favouriteMonth
  if (!fm) return null
  const max = Math.max(1, ...fm.bars.map((b) => b.count))

  return (
    <div className="my-auto rounded-3xl bg-white/55 p-6 backdrop-blur-md">
      <Eyebrow>Your favourite month to glow</Eyebrow>
      <h2 className="mt-3 font-serif text-4xl font-semibold text-[#0b0b0f]">{fm.leaderName}</h2>
      <div className="mt-6 flex h-36 items-end justify-between gap-1.5" aria-label="Appointments by month">
        {fm.bars.map((bar) => {
          const heightPct = bar.count === 0 ? 6 : Math.max(16, Math.round((bar.count / max) * 100))
          return (
            <div key={bar.monthIndex} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-28 w-full items-end">
                <div
                  className={`w-full rounded-t-md transition-all ${
                    bar.isLeader ? "bg-[#e91e63]" : "bg-stone-800/45"
                  }`}
                  style={{ height: `${heightPct}%` }}
                  title={`${bar.fullName}: ${bar.count}`}
                />
              </div>
              <span
                className={`text-[10px] font-medium ${
                  bar.isLeader ? "font-bold text-[#8f0e3b]" : "text-stone-700"
                }`}
              >
                {bar.label[0]}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function GlowHourSlide({ payload }: { payload: WrappedPayload }) {
  const gh = payload.stats.glowHour
  if (!gh) return null
  return (
    <div className="my-auto rounded-3xl border border-white/15 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
      <Eyebrow light>Your glow hour</Eyebrow>
      <h2 className="mt-5 font-serif text-5xl font-semibold leading-tight text-white sm:text-6xl">
        {gh.weekday}, <span className="text-[#f472b6] tabular-nums">{gh.timeSlot}</span>
      </h2>
      <p className="mt-5 text-lg text-stone-300">Your signature studio ritual.</p>
    </div>
  )
}

function RhythmSlide({ payload }: { payload: WrappedPayload }) {
  const r = payload.stats.rhythm
  if (!r) return null
  return (
    <div className="my-auto rounded-3xl border border-white/60 bg-white/55 p-8 shadow-xl backdrop-blur-md">
      <Eyebrow>You come back about every</Eyebrow>
      <div className="mt-5 font-serif text-6xl font-semibold text-[#0b0b0f] sm:text-7xl">
        {r.label}
      </div>
      <p className="mt-5 text-lg font-medium text-stone-800">
        Consistency is a love language.
      </p>
    </div>
  )
}

function InspirationSlide({
  payload,
  onExhausted,
}: {
  payload: WrappedPayload
  onExhausted: () => void
}) {
  const photos = payload.stats.inspirationPhotos
  const [failed, setFailed] = useState<Record<string, boolean>>({})
  const visible = photos.filter((u) => !failed[u])

  const handleError = (url: string) => {
    setFailed((prev) => {
      const next = { ...prev, [url]: true }
      const remaining = photos.filter((u) => !next[u])
      if (remaining.length === 0) {
        setTimeout(onExhausted, 0)
      }
      return next
    })
  }

  if (visible.length === 0) return null

  const gridItems = visible.slice(0, 15)
  // Deterministic highlight set: light up ~3-4 covers while the rest gently fade
  const isLit = (idx: number) =>
    gridItems.length <= 2 || idx === 0 || idx === 3 || idx === 7 || idx === 11

  return (
    <div className="my-auto rounded-3xl border border-white/60 bg-white/50 p-5 shadow-xl backdrop-blur-md">
      <Eyebrow>The inspo behind the glow</Eyebrow>
      <div
        className={`mt-4 grid gap-2 ${
          gridItems.length === 1
            ? "grid-cols-1"
            : gridItems.length === 2
              ? "grid-cols-2"
              : gridItems.length <= 6
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-3"
        }`}
      >
        {gridItems.map((url, idx) => {
          const lit = isLit(idx)
          return (
            <div
              key={url}
              className={`relative overflow-hidden rounded-xl border bg-stone-200 transition-all duration-500 ${
                gridItems.length <= 2 ? "aspect-[4/5]" : "aspect-square"
              } ${
                lit
                  ? "z-10 scale-[1.03] border-[#e91e63] opacity-100 shadow-lg ring-2 ring-[#e91e63]/45"
                  : "border-white/70 opacity-45"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Inspiration photo ${idx + 1} of ${visible.length}`}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={() => handleError(url)}
              />
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-sm font-medium text-stone-800">
        You brought {visible.length} {visible.length === 1 ? "inspiration" : "inspirations"}. We
        brought {visible.length === 1 ? "it" : "them"} to life.
      </p>
    </div>
  )
}

function OopsSlide({
  payload,
  minimalEffects,
  onOpenShare,
}: {
  payload: WrappedPayload
  minimalEffects: boolean
  onOpenShare: (card: "oops") => void
}) {
  const n = payload.stats.oopsCount
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <div className="my-auto flex flex-col items-start rounded-3xl border border-white/15 bg-black/35 p-6 text-white shadow-2xl backdrop-blur-md">
      <div className="relative mx-auto mb-5 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
        {/* Spreading pink puddle entrance underneath static bottle */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1 h-16 w-56 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,114,182,0.72)_0%,rgba(233,30,99,0.35)_55%,transparent_80%)] blur-md ${
            minimalEffects ? "opacity-80" : "wrapped-puddle-spread"
          }`}
        />
        {!imgFailed ? (
          <Image
            src={WRAPPED_MEDIA.spilledPolish}
            alt="Spilled nail polish bottle"
            fill
            sizes="288px"
            className="relative z-10 object-contain drop-shadow-2xl"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <svg viewBox="0 0 120 120" className="relative z-10 h-full w-full" aria-hidden="true">
            <ellipse cx="64" cy="96" rx="40" ry="12" fill="#fce7f3" opacity="0.85" />
            <rect x="34" y="34" width="32" height="44" rx="8" transform="rotate(-38 50 56)" fill="#111216" />
          </svg>
        )}
      </div>

      <Eyebrow light>A small confession</Eyebrow>
      <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
        Booking didn&apos;t always go to plan,{" "}
        <span className="text-pink-200">{n === 1 ? "once" : `${n} times`}</span>.
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-pink-50 sm:text-base">
        Sorry about that. Thank you for your patience, your endurance and your understanding. You
        kept coming back, and we noticed. 💅
      </p>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onOpenShare("oops")
        }}
        className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/90 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-black transition-transform active:scale-[0.97]"
      >
        <Share2 className="h-3.5 w-3.5" />
        Share this story
      </button>
    </div>
  )
}

function InvestedSlide({ payload }: { payload: WrappedPayload }) {
  const mwk = payload.stats.investedMwk
  if (mwk === null) return null
  return (
    <div className="my-auto rounded-3xl bg-white/10 p-7 backdrop-blur-md">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-xs font-medium text-stone-200">
        <Lock className="h-3.5 w-3.5 text-[#f472b6]" />
        Only you can see this
      </div>
      <p className="mt-5 text-sm uppercase tracking-[0.25em] text-stone-300">
        You&apos;ve invested
      </p>
      <div className="mt-3 font-serif text-4xl font-semibold text-white sm:text-5xl">
        MWK <AnimatedNumber value={mwk} />
      </div>
      <p className="mt-4 text-base text-stone-200">in yourself. Worth every kwacha.</p>
    </div>
  )
}

function PersonaSlide({ payload }: { payload: WrappedPayload }) {
  const persona = payload.stats.persona
  const [flipped, setFlipped] = useState(false)
  if (!persona) return null

  return (
    <div className="my-auto flex flex-col items-center text-center">
      <Eyebrow light>Your Glow Title</Eyebrow>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setFlipped((f) => !f)
        }}
        aria-pressed={flipped}
        className="group relative mt-5 w-full max-w-[320px] overflow-hidden rounded-3xl border border-white/40 bg-gradient-to-br from-white/25 via-black/45 to-black/75 p-7 text-left text-white shadow-2xl backdrop-blur-md transition-transform active:scale-[0.98]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-full rotate-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
        {!flipped ? (
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-pink-200">Lauryn Luxe Persona</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight">{persona.title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-pink-50">{persona.reason}</p>
            <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-pink-200">
              Tap card to flip
            </p>
          </div>
        ) : (
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-pink-200">By the numbers</p>
            <p className="mt-4 font-serif text-2xl font-semibold">
              {payload.stats.appointmentCount} appointments
            </p>
            {payload.stats.hours && (
              <p className="mt-1 text-base text-pink-100">{payload.stats.hours.formatted} in chair</p>
            )}
            {payload.stats.favouriteService && (
              <p className="mt-1 text-base text-pink-100">
                Top pick: {payload.stats.favouriteService.name}
              </p>
            )}
            <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-pink-200">
              Tap to flip back
            </p>
          </div>
        )}
      </button>
    </div>
  )
}

function PoweredBySlide() {
  return (
    <div
      className="my-auto flex flex-col items-center rounded-3xl border border-white/65 bg-white/60 p-8 text-center shadow-xl backdrop-blur-md"
      onClick={(e) => e.stopPropagation()}
    >
      <Eyebrow>Digital Experience</Eyebrow>
      <p className="mt-3 text-sm font-medium text-stone-700">Crafted &amp; Powered by</p>

      <div className="relative my-5 h-24 w-48">
        <Image
          src={WRAPPED_MEDIA.midasCreedLogo}
          alt="MidasCreed"
          fill
          sizes="192px"
          className="object-contain"
        />
      </div>

      <h2 className="font-serif text-3xl font-semibold text-[#0b0b0f]">MidasCreed</h2>
      <p className="mt-2 max-w-[26ch] text-sm text-stone-700">
        Engineering bespoke digital experiences.
      </p>

      <a
        href="https://www.midascreed.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:bg-stone-800 active:scale-[0.97]"
      >
        <span>Visit midascreed.com</span>
        <ExternalLink className="h-4 w-4 text-[#f472b6]" />
      </a>
    </div>
  )
}

function ThanksSlide({
  payload,
  minimalEffects,
  onReplay,
  onOpenShare,
}: {
  payload: WrappedPayload
  minimalEffects: boolean
  onReplay: () => void
  onOpenShare: () => void
}) {
  return (
    <div className="my-auto flex flex-col items-start text-left">
      <motion.div
        initial={minimalEffects ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: WRAPPED_EASE_OUT }}
      >
        <h2
          className="text-6xl leading-none text-[#f472b6] sm:text-7xl"
          style={{ fontFamily: '"Great Vibes", cursive' }}
        >
          Thank you
        </h2>
        <p className="mt-3 font-serif text-2xl text-white">for being part of our story.</p>
        <p className="mt-4 max-w-[30ch] text-base leading-relaxed text-stone-300">
          Here&apos;s to more beauty, more confidence and more unforgettable moments.
        </p>
      </motion.div>

      <div className="mt-7 flex w-full flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onOpenShare}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-lg transition-transform active:scale-[0.97]"
        >
          <Share2 className="h-4 w-4 text-[#e91e63]" />
          Share your Wrapped
        </button>

        <Link
          href="/booking"
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#e91e63] px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform active:scale-[0.97]"
        >
          Book my next appointment
        </Link>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-medium text-white transition-transform active:scale-[0.97]"
        >
          <RotateCcw className="h-4 w-4" />
          Replay
        </button>
      </div>

      <p className="mt-6 text-xs uppercase tracking-[0.22em] text-stone-400">
        Up to {payload.upToDateLabel}
      </p>
    </div>
  )
}
