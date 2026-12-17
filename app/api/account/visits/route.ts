import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth/session"
import { successfulBookingsForPhone } from "@/lib/booking-phones"
import { isPastVisit } from "@/lib/visit-time"
import { historicalBookingAmount } from "@/lib/money"

const PAST_PAGE_SIZE = 6

function looksLikeId(value: string) {
  return /^c[a-z0-9]{20,}$/i.test(value)
}

export async function GET(req: NextRequest) {
  const session = await getSessionUser()
  if (!session.configured) {
    return NextResponse.json({ error: "Neon Auth is not configured." }, { status: 503 })
  }
  if (!session.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const profile = await prisma.customerProfile.findUnique({
    where: { neonUserId: session.user.id },
  })
  if (!profile) {
    return NextResponse.json({ error: "No studio profile for this account." }, { status: 404 })
  }
  if (profile.blocked) {
    return NextResponse.json(
      { error: "You Have Been Blocked From Using Lauryn Beauty Studio", blocked: true },
      { status: 403 }
    )
  }

  const catalog = await prisma.service.findMany({ select: { id: true, name: true, duration: true, price: true } })
  const nameById = new Map(catalog.map((service) => [service.id, service.name]))
  const durationById = new Map(catalog.map((service) => [service.id, service.duration]))
  const priceById = new Map(catalog.map((service) => [service.id, service.price]))

  function serviceNames(values: string[]) {
    const names = values
      .map((value) => nameById.get(value) || (looksLikeId(value) ? null : value))
      .filter((name): name is string => Boolean(name))
    return names.length > 0 ? names : ["Service from this appointment"]
  }

  const bookings = await successfulBookingsForPhone(profile.phone)
  const upcoming = []
  const past = []
  let totalDurationMinutes = 0
  let expenditure = 0

  for (const booking of bookings) {
    const paymentIds = booking.payment?.ids as { amount?: number } | null | undefined
    const amount = historicalBookingAmount({
      storedAmount: paymentIds?.amount,
      method: booking.payment?.method,
      createdAt: booking.payment?.createdAt ?? booking.createdAt,
    })
    const item = {
      id: booking.id,
      reference: booking.reference,
      ticketId: booking.reference,
      name: booking.name,
      date: booking.date,
      timeSlot: booking.timeSlot,
      services: booking.services,
      serviceNames: serviceNames(booking.services),
      rescheduleCount: booking.rescheduleCount,
      originalDate: booking.originalDate,
      method: booking.payment?.method,
      amount,
    }
    if (isPastVisit(booking.date, booking.timeSlot)) {
      past.push(item)
      for (const serviceId of booking.services) {
        const dur = durationById.get(serviceId)
        if (typeof dur === "number") {
          totalDurationMinutes += dur
        }
        const pr = priceById.get(serviceId)
        if (typeof pr === "number") {
          expenditure += pr
        }
      }
    } else {
      upcoming.push(item)
    }
  }

  past.reverse()
  const page = Math.max(1, Number(new URL(req.url).searchParams.get("pastPage") || "1") || 1)
  const visiblePast = past.slice(0, page * PAST_PAGE_SIZE)
  const subscription = await prisma.newsletterSubscription.findFirst({
    where: { email: { equals: profile.email, mode: "insensitive" } },
    select: { id: true },
  })

  return NextResponse.json({
    name: profile.name,
    phone: profile.phone,
    newsletter: Boolean(subscription),
    upcoming,
    past: visiblePast,
    pastTotal: past.length,
    pastHasMore: visiblePast.length < past.length,
    totalDurationMinutes,
    expenditure,
  })
}
