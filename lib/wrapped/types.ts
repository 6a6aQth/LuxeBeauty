export type SlideKey =
  | "intro"
  | "count"
  | "began"
  | "years"
  | "favourite"
  | "lineup"
  | "hours"
  | "month"
  | "glowhour"
  | "rhythm"
  | "inspiration"
  | "oops"
  | "invested"
  | "persona"
  | "poweredby"
  | "thanks"

export type SlideTone = "black" | "silver" | "pink"

export interface SlideDescriptor {
  key: SlideKey
  tone: SlideTone
  autoAdvance: boolean
}

export interface YearChapter {
  year: number
  count: number
  favouriteService: string | null
  busiestMonth: string | null
}

export interface ServiceRankItem {
  id: string
  name: string
  category: string
  count: number
}

export interface MonthBar {
  monthIndex: number // 0..11
  label: string // Jan..Dec
  fullName: string
  count: number
  isLeader: boolean
}

export interface GlowPersona {
  title: string
  reason: string
}

export interface WrappedBookingInput {
  id: string
  phone: string
  date: string // YYYY-MM-DD (Africa/Blantyre)
  timeSlot: string // HH:MM
  services: string[]
  status: string
  inspirationPhotos: string[]
  createdAt: Date
  paymentStatus?: string | null
  paymentMethod?: string | null
  storedServiceTotal?: number | null
}

export interface WrappedServiceInput {
  id: string
  name: string
  duration: number
  category: string
  price: number | null
}

export interface WrappedProfileInput {
  id: string
  name: string
  phone: string
}

export interface WrappedPayload {
  firstName: string
  upToDateLabel: string
  slides: SlideDescriptor[]
  stats: {
    appointmentCount: number
    sinceMonthYear: string
    yearsLabel: string
    yearsCount: number
    firstDateLabel: string
    firstServicesLabel: string
    latestDateLabel: string | null
    yearChapters: YearChapter[]
    yearComparisonNote: string | null
    favouriteService: {
      name: string
      category: string
      count: number
      subline: string
    } | null
    lineup: {
      top: ServiceRankItem[]
      distinctCount: number
    } | null
    hours: {
      totalMinutes: number
      hours: number
      minutes: number
      formatted: string
    } | null
    favouriteMonth: {
      leaderName: string
      bars: MonthBar[]
    } | null
    glowHour: {
      weekday: string
      timeSlot: string
    } | null
    rhythm: {
      medianDays: number
      value: number
      unit: "days" | "weeks"
      label: string
    } | null
    inspirationPhotos: string[]
    oopsCount: number
    investedMwk: number | null
    persona: GlowPersona | null
    /** Cross-check parity with /account Expenditure (current catalog sum over past appointments) */
    accountExpenditureMwk: number
  }
  copySeed: number
}
