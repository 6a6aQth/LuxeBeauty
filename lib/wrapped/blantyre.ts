import { blantyreAppointmentTime, isPastVisit } from "@/lib/visit-time"

export { blantyreAppointmentTime, isPastVisit }

const MONTHS_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

const WEEKDAYS_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const

export interface BlantyreDateParts {
  year: number
  monthIndex: number // 0..11
  day: number
  weekdayIndex: number // 0..6 (0=Sun)
  monthName: string
  monthShort: string
  weekdayName: string
}

/** Parse YYYY-MM-DD in Africa/Blantyre (UTC+02:00, no DST). */
export function parseBlantyreDateParts(dateStr: string): BlantyreDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (!match) return null
  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  const day = Number(match[3])
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null

  // Noon UTC+02:00 avoids any boundary ambiguity
  const d = new Date(`${match[1]}-${match[2]}-${match[3]}T12:00:00+02:00`)
  if (Number.isNaN(d.getTime())) return null
  const weekdayIndex = d.getUTCDay()
  // Verify date didn't roll over (e.g. Feb 30)
  const utcDay = new Date(d.getTime() + 2 * 60 * 60 * 1000).getUTCDate()
  if (utcDay !== day) return null

  return {
    year,
    monthIndex,
    day,
    weekdayIndex,
    monthName: MONTHS_FULL[monthIndex],
    monthShort: MONTHS_SHORT[monthIndex],
    weekdayName: WEEKDAYS_FULL[weekdayIndex],
  }
}

/** Format a Date in Africa/Blantyre as YYYY-MM-DD. */
export function formatBlantyreYmd(date: Date): string {
  const shifted = new Date(date.getTime() + 2 * 60 * 60 * 1000)
  const y = shifted.getUTCFullYear()
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0")
  const d = String(shifted.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function formatLongBlantyreDate(dateStr: string, includeWeekday = false): string {
  const p = parseBlantyreDateParts(dateStr)
  if (!p) return dateStr
  return includeWeekday
    ? `${p.weekdayName}, ${p.day} ${p.monthName} ${p.year}`
    : `${p.day} ${p.monthName} ${p.year}`
}

export function formatMonthYear(dateStr: string): string {
  const p = parseBlantyreDateParts(dateStr)
  if (!p) return dateStr
  return `${p.monthName} ${p.year}`
}

export function getMonthShortLabel(monthIndex: number): string {
  return MONTHS_SHORT[monthIndex] ?? ""
}

export function getMonthFullLabel(monthIndex: number): string {
  return MONTHS_FULL[monthIndex] ?? ""
}

/** Whole calendar-day difference between two Blantyre YYYY-MM-DD strings. */
export function daysBetweenBlantyre(earlierDate: string, laterDate: string): number {
  const a = new Date(`${earlierDate}T00:00:00+02:00`).getTime()
  const b = new Date(`${laterDate}T00:00:00+02:00`).getTime()
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.max(0, Math.round((b - a) / (24 * 60 * 60 * 1000)))
}
