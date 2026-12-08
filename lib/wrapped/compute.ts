import { canonicalPhone } from "@/lib/phone"
import {
  blantyreAppointmentTime,
  daysBetweenBlantyre,
  formatBlantyreYmd,
  formatLongBlantyreDate,
  formatMonthYear,
  getMonthFullLabel,
  getMonthShortLabel,
  isPastVisit,
  parseBlantyreDateParts,
} from "./blantyre"
import type {
  GlowPersona,
  MonthBar,
  ServiceRankItem,
  SlideDescriptor,
  WrappedBookingInput,
  WrappedPayload,
  WrappedProfileInput,
  WrappedServiceInput,
  YearChapter,
} from "./types"

function hashSeed(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function safeFirstName(rawName: string): string {
  const cleaned = rawName.trim()
  if (!cleaned || cleaned.includes("@") || /^\+?\d[\d\s-]+$/.test(cleaned)) {
    return "there"
  }
  const first = cleaned.split(/\s+/)[0] || ""
  if (!first || first.length > 28 || /[^a-zA-Z'\-À-ÖØ-öø-ÿ]/.test(first)) {
    return "there"
  }
  return first
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[mid]
  return (sorted[mid - 1] + sorted[mid]) / 2
}

function formatDurationHoursMinutes(totalMinutes: number): {
  totalMinutes: number
  hours: number
  minutes: number
  formatted: string
} {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) {
    return { totalMinutes, hours, minutes, formatted: `${minutes} min` }
  }
  if (minutes === 0) {
    return {
      totalMinutes,
      hours,
      minutes,
      formatted: `${hours} ${hours === 1 ? "hr" : "hrs"}`,
    }
  }
  return {
    totalMinutes,
    hours,
    minutes,
    formatted: `${hours} ${hours === 1 ? "hr" : "hrs"} ${minutes} min`,
  }
}

function resolveUniqueLeader(counts: Map<string, number>): string | null {
  let bestKey: string | null = null
  let bestCount = 0
  let tied = false
  for (const [key, count] of counts.entries()) {
    if (count > bestCount) {
      bestKey = key
      bestCount = count
      tied = false
    } else if (count === bestCount && count > 0) {
      tied = true
    }
  }
  return tied || bestCount === 0 ? null : bestKey
}

function resolveModeWithRecentTieBreak<T extends string>(
  items: { key: T; timestamp: number }[],
): { value: T; isUnique: boolean } | null {
  if (items.length === 0) return null
  const stats = new Map<T, { count: number; latestTs: number }>()
  for (const item of items) {
    const prev = stats.get(item.key)
    if (!prev) {
      stats.set(item.key, { count: 1, latestTs: item.timestamp })
    } else {
      stats.set(item.key, {
        count: prev.count + 1,
        latestTs: Math.max(prev.latestTs, item.timestamp),
      })
    }
  }
  let bestKey: T | null = null
  let bestCount = 0
  let bestTs = -1
  let tiedAtTop = false

  for (const [key, s] of stats.entries()) {
    if (s.count > bestCount) {
      bestKey = key
      bestCount = s.count
      bestTs = s.latestTs
      tiedAtTop = false
    } else if (s.count === bestCount) {
      tiedAtTop = true
      if (s.latestTs > bestTs) {
        bestKey = key
        bestTs = s.latestTs
      }
    }
  }
  if (!bestKey) return null
  return { value: bestKey, isUnique: !tiedAtTop }
}

function computePersona(params: {
  n: number
  distinctServices: number
  topServiceName: string | null
  topServiceCount: number
  totalServiceOccurrences: number
  firstDate: string
  nowYmd: string
  nowYear: number
  firstYear: number
  medianGapDays: number | null
  morningCount: number
  afternoonCount: number
  saturdayCount: number
}): GlowPersona {
  const {
    n,
    distinctServices,
    topServiceName,
    topServiceCount,
    totalServiceOccurrences,
    firstDate,
    nowYmd,
    nowYear,
    firstYear,
    medianGapDays,
    morningCount,
    afternoonCount,
    saturdayCount,
  } = params

  const share = totalServiceOccurrences > 0 ? topServiceCount / totalServiceOccurrences : 0
  const daysSinceFirst = daysBetweenBlantyre(firstDate, nowYmd)

  if (n <= 2 && daysSinceFirst <= 90) {
    return {
      title: "The Fresh Start",
      reason: `${n} ${n === 1 ? "appointment" : "appointments"} in your first ${Math.max(1, daysSinceFirst)} days with us.`,
    }
  }
  if (nowYear - firstYear >= 2 && n >= 6) {
    return {
      title: "The OG",
      reason: `With us since ${firstYear} across ${n} appointments.`,
    }
  }
  if (n >= 8 || (n >= 4 && medianGapDays !== null && medianGapDays <= 45)) {
    return {
      title: "The Regular",
      reason:
        medianGapDays !== null && n >= 4
          ? `${n} appointments, returning roughly every ${Math.max(1, Math.round(medianGapDays / 7))} weeks.`
          : `${n} appointments and counting.`,
    }
  }
  if (distinctServices >= 4 && share < 0.5) {
    return {
      title: "The Explorer",
      reason: `${distinctServices} different services tried across ${n} appointments.`,
    }
  }
  if (topServiceName && topServiceCount >= 3 && share >= 0.5) {
    return {
      title: "The Signature",
      reason: `${topServiceName} booked ${topServiceCount} times — ${Math.round(share * 100)}% of your picks.`,
    }
  }
  if (n >= 3 && morningCount / n >= 0.6) {
    return {
      title: "The Early Bird",
      reason: `${morningCount} of your ${n} appointments were booked before noon.`,
    }
  }
  if (n >= 3 && afternoonCount / n >= 0.6) {
    return {
      title: "The Golden Hour",
      reason: `${afternoonCount} of your ${n} appointments were afternoon slots from 13:00 onward.`,
    }
  }
  if (n >= 3 && saturdayCount / n >= 0.5) {
    return {
      title: "The Weekend Glam",
      reason: `${saturdayCount} of your ${n} appointments landed on a Saturday.`,
    }
  }
  return {
    title: "The Glow Getter",
    reason: `${n} ${n === 1 ? "appointment" : "appointments"} of pure Lauryn Luxe self-care.`,
  }
}

export function computeWrapped(input: {
  profile: WrappedProfileInput
  bookings: WrappedBookingInput[]
  services: WrappedServiceInput[]
  now?: Date
}): WrappedPayload {
  const now = input.now ?? new Date()
  const nowYmd = formatBlantyreYmd(now)
  const nowParts = parseBlantyreDateParts(nowYmd)
  const nowYear = nowParts?.year ?? now.getUTCFullYear()

  const profilePhone = canonicalPhone(input.profile.phone)
  const serviceById = new Map(input.services.map((s) => [s.id, s]))

  // Filter all bookings belonging to this canonical phone
  const customerBookings = input.bookings.filter((b) => {
    const bp = canonicalPhone(b.phone)
    return Boolean(profilePhone && bp && bp === profilePhone)
  })

  // Qualifying appointments: status === "successful" AND past Blantyre slot
  const qualifying = customerBookings
    .filter((b) => b.status === "successful" && isPastVisit(b.date, b.timeSlot, now))
    .map((b) => ({
      booking: b,
      ts: blantyreAppointmentTime(b.date, b.timeSlot).getTime(),
      parts: parseBlantyreDateParts(b.date),
    }))
    .filter((x) => !Number.isNaN(x.ts) && x.parts !== null)
    .sort((a, b) => a.ts - b.ts)

  const appointmentCount = qualifying.length

  // Unsuccessful attempts (4.7): distinct non-successful payment attempts excluding in-flight (< 1 hour old)
  const oneHourAgoMs = now.getTime() - 60 * 60 * 1000
  const oopsCount =
    appointmentCount >= 1
      ? customerBookings.filter((b) => {
          if (b.status === "successful") return false
          const isFailedOrExpired =
            b.status === "failed" ||
            b.status === "expired" ||
            b.status === "cancelled" ||
            b.paymentStatus === "failed" ||
            b.paymentStatus === "expired"
          if (isFailedOrExpired) return true
          // Pending booking whose attempt started > 1 hour ago
          return b.createdAt.getTime() <= oneHourAgoMs
        }).length
      : 0

  const firstName = safeFirstName(input.profile.name)
  const copySeed = hashSeed(input.profile.id)
  const upToDateLabel = formatLongBlantyreDate(nowYmd, false)

  if (appointmentCount === 0) {
    return {
      firstName,
      upToDateLabel,
      slides: [],
      stats: {
        appointmentCount: 0,
        sinceMonthYear: "",
        yearsLabel: "",
        yearsCount: 0,
        firstDateLabel: "",
        firstServicesLabel: "",
        latestDateLabel: null,
        yearChapters: [],
        yearComparisonNote: null,
        favouriteService: null,
        lineup: null,
        hours: null,
        favouriteMonth: null,
        glowHour: null,
        rhythm: null,
        inspirationPhotos: [],
        oopsCount: 0,
        investedMwk: null,
        persona: null,
        accountExpenditureMwk: 0,
      },
      copySeed,
    }
  }

  const first = qualifying[0]
  const latest = qualifying[qualifying.length - 1]
  const sinceMonthYear = formatMonthYear(first.booking.date)
  const totalDaysWithUs = daysBetweenBlantyre(first.booking.date, nowYmd)
  const yearsCount = Math.max(0, Math.floor(totalDaysWithUs / 365))
  const yearsLabel =
    totalDaysWithUs < 365
      ? "Your first year with us."
      : `${yearsCount} ${yearsCount === 1 ? "year" : "years"} and counting.`

  const firstDateLabel = formatLongBlantyreDate(first.booking.date, true)
  const firstResolvedNames = first.booking.services
    .map((id) => serviceById.get(id)?.name)
    .filter((name): name is string => Boolean(name))
  const firstServicesLabel =
    firstResolvedNames.length > 0 ? firstResolvedNames.join(", ") : "your studio treatment"
  const latestDateLabel =
    appointmentCount >= 2 ? formatLongBlantyreDate(latest.booking.date, false) : null

  // Service counts, durations, and expenditure
  const serviceCounts = new Map<string, { service: WrappedServiceInput; count: number; latestTs: number }>()
  let totalMinutes = 0
  let totalServiceOccurrences = 0
  let accountExpenditureMwk = 0

  let allHaveStoredTotal = true
  let investedSum = 0

  // Time/calendar accumulators
  const monthCounts = Array.from({ length: 12 }, () => 0)
  const weekdayItems: { key: string; timestamp: number }[] = []
  const slotItems: { key: string; timestamp: number }[] = []
  const yearMap = new Map<
    number,
    {
      bookings: typeof qualifying
    }
  >()

  let morningCount = 0
  let afternoonCount = 0
  let saturdayCount = 0

  for (const item of qualifying) {
    const { booking, ts, parts } = item
    if (!parts) continue

    monthCounts[parts.monthIndex] += 1
    weekdayItems.push({ key: parts.weekdayName, timestamp: ts })
    slotItems.push({ key: booking.timeSlot, timestamp: ts })

    const hour = Number(booking.timeSlot.split(":")[0])
    if (!Number.isNaN(hour)) {
      if (hour < 12) morningCount += 1
      if (hour >= 13) afternoonCount += 1
    }
    if (parts.weekdayIndex === 6) saturdayCount += 1

    const yrEntry = yearMap.get(parts.year) ?? { bookings: [] }
    yrEntry.bookings.push(item)
    yearMap.set(parts.year, yrEntry)

    let bookingCatalogTotal = 0
    for (const sId of booking.services) {
      const svc = serviceById.get(sId)
      if (!svc) continue // silently drop unresolved ids
      totalServiceOccurrences += 1
      if (typeof svc.duration === "number" && svc.duration > 0) {
        totalMinutes += svc.duration
      }
      if (typeof svc.price === "number" && svc.price > 0) {
        accountExpenditureMwk += svc.price
        bookingCatalogTotal += svc.price
      }
      const prev = serviceCounts.get(svc.id)
      if (!prev) {
        serviceCounts.set(svc.id, { service: svc, count: 1, latestTs: ts })
      } else {
        serviceCounts.set(svc.id, {
          service: svc,
          count: prev.count + 1,
          latestTs: Math.max(prev.latestTs, ts),
        })
      }
    }

    if (typeof booking.storedServiceTotal === "number" && Number.isFinite(booking.storedServiceTotal)) {
      investedSum += booking.storedServiceTotal
    } else if (bookingCatalogTotal > 0) {
      investedSum += bookingCatalogTotal
    } else {
      allHaveStoredTotal = false
    }
  }

  // Ranked services (count desc, tie-break most recent)
  const rankedServices = [...serviceCounts.values()].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count
    return b.latestTs - a.latestTs
  })

  const topEntry = rankedServices[0] ?? null
  const favouriteService = topEntry
    ? {
        name: topEntry.service.name,
        category: topEntry.service.category,
        count: topEntry.count,
        subline:
          topEntry.count === 1
            ? "Your signature, so far."
            : `Booked ${topEntry.count} times. Because you love looking your best.`,
      }
    : null

  const lineupTop: ServiceRankItem[] = rankedServices.slice(0, 5).map((entry) => ({
    id: entry.service.id,
    name: entry.service.name,
    category: entry.service.category,
    count: entry.count,
  }))
  const lineup =
    rankedServices.length >= 3
      ? { top: lineupTop, distinctCount: rankedServices.length }
      : null

  const hours = totalMinutes > 0 ? formatDurationHoursMinutes(totalMinutes) : null

  // Per-year chapters (only when >= 2 calendar years)
  const sortedYears = [...yearMap.keys()].sort((a, b) => a - b)
  const yearChapters: YearChapter[] =
    sortedYears.length >= 2
      ? sortedYears.map((yr) => {
          const yrBookings = yearMap.get(yr)!.bookings
          const yrSvcCounts = new Map<string, { name: string; count: number; latestTs: number }>()
          const yrMonths = new Map<string, { name: string; count: number; latestTs: number }>()
          for (const b of yrBookings) {
            if (b.parts) {
              const mName = b.parts.monthName
              const prevM = yrMonths.get(mName)
              yrMonths.set(mName, {
                name: mName,
                count: (prevM?.count ?? 0) + 1,
                latestTs: Math.max(prevM?.latestTs ?? 0, b.ts),
              })
            }
            for (const sId of b.booking.services) {
              const svc = serviceById.get(sId)
              if (!svc) continue
              const prevS = yrSvcCounts.get(svc.id)
              yrSvcCounts.set(svc.id, {
                name: svc.name,
                count: (prevS?.count ?? 0) + 1,
                latestTs: Math.max(prevS?.latestTs ?? 0, b.ts),
              })
            }
          }
          const topYrSvc = [...yrSvcCounts.values()].sort(
            (a, b) => b.count - a.count || b.latestTs - a.latestTs,
          )[0]
          const topYrMonth = [...yrMonths.values()].sort(
            (a, b) => b.count - a.count || b.latestTs - a.latestTs,
          )[0]
          return {
            year: yr,
            count: yrBookings.length,
            favouriteService: topYrSvc?.name ?? null,
            busiestMonth: topYrMonth?.name ?? null,
          }
        })
      : []

  let yearComparisonNote: string | null = null
  if (yearChapters.length >= 2) {
    const prevYr = yearChapters[yearChapters.length - 2]
    const lastYr = yearChapters[yearChapters.length - 1]
    const diff = lastYr.count - prevYr.count
    if (diff > 0) {
      yearComparisonNote = `${diff} more ${diff === 1 ? "appointment" : "appointments"} in ${lastYr.year} than ${prevYr.year}.`
    } else if (diff === 0) {
      yearComparisonNote = `Steady glow: ${lastYr.count} appointments in both ${prevYr.year} and ${lastYr.year}.`
    }
  }

  // Favourite month (>= 3 appointments, >= 2 distinct months, unique leader)
  const distinctMonthsWithVisits = monthCounts.filter((c) => c > 0).length
  const monthLeaderMap = new Map<string, number>()
  monthCounts.forEach((count, idx) => {
    if (count > 0) monthLeaderMap.set(String(idx), count)
  })
  const uniqueMonthLeaderIdx = resolveUniqueLeader(monthLeaderMap)
  const favouriteMonth =
    appointmentCount >= 3 && distinctMonthsWithVisits >= 2 && uniqueMonthLeaderIdx !== null
      ? {
          leaderName: getMonthFullLabel(Number(uniqueMonthLeaderIdx)),
          bars: monthCounts.map((count, monthIndex): MonthBar => ({
            monthIndex,
            label: getMonthShortLabel(monthIndex),
            fullName: getMonthFullLabel(monthIndex),
            count,
            isLeader: monthIndex === Number(uniqueMonthLeaderIdx),
          })),
        }
      : null

  // Glow hour (>= 3 appointments with weekday and slot modes)
  const weekdayMode = appointmentCount >= 3 ? resolveModeWithRecentTieBreak(weekdayItems) : null
  const slotMode = appointmentCount >= 3 ? resolveModeWithRecentTieBreak(slotItems) : null
  const glowHour =
    appointmentCount >= 3 && weekdayMode && slotMode
      ? { weekday: weekdayMode.value, timeSlot: slotMode.value }
      : null

  // Rhythm (median days between consecutive qualifying slots, >= 3 appointments)
  let rhythm: WrappedPayload["stats"]["rhythm"] = null
  let medianGapDays: number | null = null
  if (appointmentCount >= 3) {
    const gaps: number[] = []
    for (let i = 1; i < qualifying.length; i++) {
      const gap = daysBetweenBlantyre(qualifying[i - 1].booking.date, qualifying[i].booking.date)
      gaps.push(gap)
    }
    const med = median(gaps)
    medianGapDays = med
    if (med > 0) {
      if (med < 21) {
        const val = Math.max(1, Math.round(med))
        rhythm = {
          medianDays: med,
          value: val,
          unit: "days",
          label: `${val} ${val === 1 ? "day" : "days"}`,
        }
      } else {
        const val = Math.max(1, Math.round(med / 7))
        rhythm = {
          medianDays: med,
          value: val,
          unit: "weeks",
          label: `${val} ${val === 1 ? "week" : "weeks"}`,
        }
      }
    }
  }

  // Inspiration photos (up to 15 most recent deduplicated)
  const seenPhotos = new Set<string>()
  const inspirationPhotos: string[] = []
  for (let i = qualifying.length - 1; i >= 0 && inspirationPhotos.length < 15; i--) {
    const photos = qualifying[i].booking.inspirationPhotos || []
    for (const url of photos) {
      if (typeof url === "string" && url.trim() && !seenPhotos.has(url)) {
        seenPhotos.add(url)
        inspirationPhotos.push(url)
        if (inspirationPhotos.length >= 15) break
      }
    }
  }

  // Invested (private): uses stored total per booking, falling back to current catalog prices
  const investedMwk =
    investedSum > 0 ? investedSum : accountExpenditureMwk > 0 ? accountExpenditureMwk : null

  // Persona (Glow Title)
  const persona = computePersona({
    n: appointmentCount,
    distinctServices: rankedServices.length,
    topServiceName: topEntry?.service.name ?? null,
    topServiceCount: topEntry?.count ?? 0,
    totalServiceOccurrences,
    firstDate: first.booking.date,
    nowYmd,
    nowYear,
    firstYear: first.parts?.year ?? nowYear,
    medianGapDays,
    morningCount,
    afternoonCount,
    saturdayCount,
  })

  // Server-decided ordered slide list (50% silver, 30% black, 20% pink)
  const slides: SlideDescriptor[] = [
    { key: "intro", tone: "black", autoAdvance: false },
    { key: "count", tone: "silver", autoAdvance: true },
    { key: "began", tone: "silver", autoAdvance: true },
  ]

  if (yearChapters.length >= 2) {
    slides.push({ key: "years", tone: "silver", autoAdvance: false })
  }
  if (favouriteService) {
    slides.push({ key: "favourite", tone: "pink", autoAdvance: true })
  }
  if (lineup) {
    slides.push({ key: "lineup", tone: "silver", autoAdvance: true })
  }
  if (hours) {
    slides.push({ key: "hours", tone: "black", autoAdvance: true })
  }
  if (favouriteMonth) {
    slides.push({ key: "month", tone: "silver", autoAdvance: true })
  }
  if (glowHour) {
    slides.push({ key: "glowhour", tone: "black", autoAdvance: true })
  }
  if (rhythm) {
    slides.push({ key: "rhythm", tone: "silver", autoAdvance: true })
  }
  if (inspirationPhotos.length > 0) {
    slides.push({ key: "inspiration", tone: "silver", autoAdvance: true })
  }
  if (oopsCount >= 1) {
    slides.push({ key: "oops", tone: "pink", autoAdvance: false })
  }
  if (investedMwk !== null) {
    slides.push({ key: "invested", tone: "black", autoAdvance: true })
  }
  slides.push({ key: "persona", tone: "pink", autoAdvance: false })
  slides.push({ key: "poweredby", tone: "silver", autoAdvance: true })
  slides.push({ key: "thanks", tone: "black", autoAdvance: false })

  return {
    firstName,
    upToDateLabel,
    slides,
    stats: {
      appointmentCount,
      sinceMonthYear,
      yearsLabel,
      yearsCount,
      firstDateLabel,
      firstServicesLabel,
      latestDateLabel,
      yearChapters,
      yearComparisonNote,
      favouriteService,
      lineup,
      hours,
      favouriteMonth,
      glowHour,
      rhythm,
      inspirationPhotos,
      oopsCount,
      investedMwk,
      persona,
      accountExpenditureMwk,
    },
    copySeed,
  }
}
