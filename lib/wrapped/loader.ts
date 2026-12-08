import prisma from "@/lib/prisma"
import { canonicalPhone } from "@/lib/phone"
import { computeWrapped } from "./compute"
import type { WrappedBookingInput, WrappedPayload } from "./types"

export async function isWrappedEnabled(): Promise<boolean> {
  try {
    const settings = await prisma.siteSettings.findFirst({
      select: { wrappedEnabled: true },
    })
    return Boolean(settings?.wrappedEnabled)
  } catch {
    return false
  }
}

function extractStoredServiceTotal(ids: unknown): number | null {
  if (!ids || typeof ids !== "object" || Array.isArray(ids)) return null
  const val = (ids as Record<string, unknown>).serviceTotal
  return typeof val === "number" && Number.isFinite(val) ? val : null
}

export async function loadWrappedForProfile(profile: {
  id: string
  name: string
  phone: string
}): Promise<WrappedPayload> {
  const target = canonicalPhone(profile.phone)
  if (!target) {
    return computeWrapped({
      profile,
      bookings: [],
      services: [],
    })
  }

  const [allBookings, services] = await Promise.all([
    prisma.booking.findMany({
      include: {
        payment: {
          select: {
            status: true,
            method: true,
            ids: true,
          },
        },
      },
      orderBy: { date: "asc" },
    }),
    prisma.service.findMany({
      select: {
        id: true,
        name: true,
        duration: true,
        category: true,
        price: true,
      },
    }),
  ])

  const bookings: WrappedBookingInput[] = allBookings
    .filter((b) => canonicalPhone(b.phone) === target)
    .map((b) => ({
      id: b.id,
      phone: b.phone,
      date: b.date,
      timeSlot: b.timeSlot,
      services: b.services,
      status: b.status,
      inspirationPhotos: b.inspirationPhotos,
      createdAt: b.createdAt,
      paymentStatus: b.payment?.status ?? null,
      paymentMethod: b.payment?.method ?? null,
      storedServiceTotal: extractStoredServiceTotal(b.payment?.ids),
    }))

  return computeWrapped({
    profile,
    bookings,
    services,
  })
}
