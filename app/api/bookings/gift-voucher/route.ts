import { NextResponse } from "next/server"
import crypto from "node:crypto"
import prisma from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth/session"
import { canonicalPhone } from "@/lib/phone"
import { findBlockedPhoneMatch, BLOCKED_MESSAGE } from "@/lib/blocked-phone"
import { sumServicePrices } from "@/lib/service-total"
import { getSlotsForDate } from "@/lib/time-slots"
import { heldBookingWhere } from "@/lib/slots"
import { confirmPaidBooking } from "@/lib/confirm-booking"

export const maxDuration = 60

function newReference(): string {
  const n = crypto.randomInt(100000, 999999)
  return `LLB-${Date.now()}-${n}`
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { formData, useSession, voucherCode, submitToken } = body as {
      formData?: Record<string, unknown>
      useSession?: boolean
      voucherCode?: string
      submitToken?: string
    }

    if (!formData) {
      return NextResponse.json({ ok: false, message: "Booking details are required." }, { status: 400 })
    }
    if (!submitToken || typeof submitToken !== "string") {
      return NextResponse.json({ ok: false, message: "Refresh the page and try again." }, { status: 400 })
    }

    const code = String(voucherCode ?? "").trim().toUpperCase()
    if (!code) {
      return NextResponse.json({ ok: false, message: "Enter your Gift Voucher code." }, { status: 400 })
    }

    if (useSession) {
      const session = await getSessionUser()
      if (!session.configured) {
        return NextResponse.json({ ok: false, message: "Neon Auth is not configured." }, { status: 503 })
      }
      if (!session.user) {
        return NextResponse.json({ ok: false, message: "Sign in required." }, { status: 401 })
      }
      const profile = await prisma.customerProfile.findUnique({
        where: { neonUserId: session.user.id },
      })
      if (!profile) {
        return NextResponse.json({ ok: false, message: "Finish your account details before booking." }, { status: 409 })
      }
      if (profile.blocked) {
        return NextResponse.json(
          { ok: false, blocked: true, error: BLOCKED_MESSAGE, message: BLOCKED_MESSAGE },
          { status: 403 }
        )
      }
      formData.name = profile.name
      formData.email = profile.email
      formData.phone = profile.phone
    }

    const phone = canonicalPhone(String(formData.phone ?? ""))
    if (!phone) {
      return NextResponse.json({ ok: false, message: "That phone number format is not okay." }, { status: 400 })
    }

    // Booking guard (FR-31): check both CustomerProfile.blocked and BlockedPhone BEFORE any DB writes.
    const isBlocked = await findBlockedPhoneMatch([phone])
    if (isBlocked) {
      return NextResponse.json(
        { ok: false, blocked: true, error: BLOCKED_MESSAGE, message: BLOCKED_MESSAGE },
        { status: 403 }
      )
    }

    const date = String(formData.date ?? "")
    const timeSlot = String(formData.timeSlot ?? "")
    const name = String(formData.name ?? "").trim()
    const email = formData.email ? String(formData.email).trim() : null
    const notes = formData.notes ? String(formData.notes).trim() : null
    const inspirationPhotos = Array.isArray(formData.inspirationPhotos)
      ? formData.inspirationPhotos.map(String)
      : []
    const services = Array.isArray(formData.services)
      ? [...new Set(formData.services.map(String))]
      : []

    if (!name || !date || !timeSlot || services.length === 0) {
      return NextResponse.json({ ok: false, message: "Booking details are incomplete." }, { status: 400 })
    }

    const possibleSlots = getSlotsForDate(new Date(date))
    if (!possibleSlots.includes(timeSlot)) {
      return NextResponse.json(
        { ok: false, message: `The time slot ${timeSlot} is not available for ${date}.` },
        { status: 400 }
      )
    }

    const priced = await sumServicePrices(services)
    if ("message" in priced) {
      return NextResponse.json({ ok: false, message: priced.message }, { status: 400 })
    }

    // Idempotent check on submitToken
    const existing = await prisma.booking.findUnique({
      where: { submitToken },
      include: { payment: { select: { method: true } } },
    })
    if (existing && existing.status === "successful") {
      return NextResponse.json({
        ok: true,
        booking: {
          id: existing.id,
          name: existing.name,
          date: existing.date,
          timeSlot: existing.timeSlot,
          services: existing.services,
          reference: existing.reference,
          method: existing.payment?.method ?? "gift_voucher",
          amount: 0,
        },
      })
    }

    // Validate Gift Voucher (must be active with positive remaining balance; NO deduction here)
    const voucher = await prisma.giftVoucher.findUnique({
      where: { voucherId: code },
    })
    if (!voucher || voucher.status !== "active" || voucher.remainingBalance <= 0) {
      return NextResponse.json(
        { ok: false, message: "Gift voucher not found, not active, or has no remaining balance." },
        { status: 400 }
      )
    }

    const reference = newReference()
    const paymentId = `gv_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`

    const created = await prisma.$transaction(async (tx) => {
      const clash = await tx.booking.findFirst({
        where: { date, timeSlot, ...heldBookingWhere() },
        select: { id: true },
      })
      if (clash) {
        throw new Error("SLOT_TAKEN")
      }

      const booking = await tx.booking.create({
        data: {
          name,
          phone,
          email,
          date,
          timeSlot,
          services,
          notes,
          inspirationPhotos,
          reference,
          status: "successful",
          submitToken,
        },
      })

      await tx.payment.create({
        data: {
          id: paymentId,
          bookingId: booking.id,
          reference: booking.reference,
          customerName: booking.name,
          method: "gift_voucher",
          status: "success",
          ids: {
            amount: 0,
            voucherId: voucher.voucherId,
          },
        },
      })

      return booking
    })

    await confirmPaidBooking(created.id).catch((err) => {
      console.error("[bookings/gift-voucher] confirmPaidBooking error:", err)
    })

    return NextResponse.json({
      ok: true,
      booking: {
        id: created.id,
        name: created.name,
        date: created.date,
        timeSlot: created.timeSlot,
        services: created.services,
        reference: created.reference,
        method: "gift_voucher",
        amount: 0,
      },
    })
  } catch (error: any) {
    if (error?.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { ok: false, message: "That time was just taken. Please choose another slot." },
        { status: 409 }
      )
    }
    console.error("[api/bookings/gift-voucher] error:", error)
    return NextResponse.json(
      { ok: false, message: "Could not confirm your booking with this gift voucher." },
      { status: 500 }
    )
  }
}
