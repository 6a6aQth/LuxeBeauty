import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth/session"
import { successfulBookingsForPhone } from "@/lib/booking-phones"
import { isPastVisit } from "@/lib/visit-time"
import { isWrappedEnabled } from "@/lib/wrapped/loader"

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
}

export async function GET() {
  const enabled = await isWrappedEnabled()
  if (!enabled) {
    return NextResponse.json(
      { enabled: false, signedIn: false, eligible: false, blocked: false },
      { headers: NO_STORE_HEADERS },
    )
  }

  const session = await getSessionUser()
  if (!session.configured || !session.user) {
    return NextResponse.json(
      { enabled: true, signedIn: false, eligible: false, blocked: false },
      { headers: NO_STORE_HEADERS },
    )
  }

  const profile = await prisma.customerProfile.findUnique({
    where: { neonUserId: session.user.id },
    select: { phone: true, blocked: true },
  })

  if (!profile) {
    return NextResponse.json(
      { enabled: true, signedIn: true, eligible: false, blocked: false },
      { headers: NO_STORE_HEADERS },
    )
  }

  if (profile.blocked) {
    return NextResponse.json(
      { enabled: true, signedIn: true, eligible: false, blocked: true },
      { headers: NO_STORE_HEADERS },
    )
  }

  const bookings = await successfulBookingsForPhone(profile.phone)
  const eligible = bookings.some((b) => isPastVisit(b.date, b.timeSlot))

  return NextResponse.json(
    { enabled: true, signedIn: true, eligible, blocked: false },
    { headers: NO_STORE_HEADERS },
  )
}
