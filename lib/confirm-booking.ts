import prisma from "@/lib/prisma"
import { logPaymentEvent } from "@/lib/paymentLogger"
import { sendBookingSMS } from "@/lib/sms"
import { sendStudioBookingEmail, sendTicketEmail } from "@/lib/ticket-email"
import { amountForMethod, formatMwk } from "@/lib/money"
import { formatTime } from "@/lib/time-slots"
import { getExpectedPaymentAmount } from "@/lib/payments"

function formatVisitDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Blantyre",
  }).format(date)
}

export async function confirmPaidBooking(bookingId: string) {
  const fresh = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { payment: { select: { method: true, ids: true } } },
  })
  if (!fresh) {
    return { ok: false as const, reason: "missing" as const }
  }
  if (fresh.status !== "successful") {
    return { ok: false as const, reason: "unpaid" as const }
  }

  await logPaymentEvent({
    txRef: fresh.reference,
    bookingId: fresh.id,
    eventType: "booking_updated",
    status: "successful",
    message: "Marked booking successful",
  })

  const services = await prisma.service.findMany({
    where: { id: { in: fresh.services } },
    select: { id: true, name: true },
  })
  const serviceNames = fresh.services.map((id) => services.find((service) => service.id === id)?.name ?? id)
  const amount = await getExpectedPaymentAmount({
    method: fresh.payment?.method ?? "mobile",
    booking: {
      timeSlot: fresh.timeSlot,
      services: fresh.services,
    },
    ids: fresh.payment?.ids,
  })
  const visitDate = formatVisitDate(fresh.date)
  const visitTime = formatTime(fresh.timeSlot)
  const serviceList = serviceNames.filter(Boolean).join(", ")
  const feeLabel = `${formatMwk(amount)} (Paid)`
  const sms = [
    "Lauryn Luxe booking confirmed.",
    `Ticket: ${fresh.reference}`,
    `Date: ${visitDate}`,
    `Time: ${visitTime}`,
    `Services: ${serviceList || "See your ticket"}`,
    `Payment: ${feeLabel}`,
    "Show this ticket at the studio.",
  ]
    .filter(Boolean)
    .join("\n")

  try {
    await sendBookingSMS(fresh.phone, sms)
    await logPaymentEvent({
      txRef: fresh.reference,
      bookingId: fresh.id,
      eventType: "sms_sent",
      status: "sent",
      message: "Confirmation SMS sent",
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "SMS failed"
    console.error("[sms] confirmation failed", fresh.reference, message)
    await logPaymentEvent({
      txRef: fresh.reference,
      bookingId: fresh.id,
      eventType: "sms_sent",
      status: "error",
      message,
    })
  }

  if (fresh.email) {
    try {
      await sendTicketEmail({
        email: fresh.email,
        name: fresh.name,
        date: fresh.date,
        timeSlot: fresh.timeSlot,
        ticketId: fresh.reference,
        serviceNames,
        amount,
      })
      await logPaymentEvent({
        txRef: fresh.reference,
        bookingId: fresh.id,
        eventType: "ticket_email_sent",
        status: "sent",
        message: "Ticket email sent",
      })
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Ticket email failed"
      await logPaymentEvent({
        txRef: fresh.reference,
        bookingId: fresh.id,
        eventType: "ticket_email_sent",
        status: "error",
        message,
      })
    }
  }

  try {
    await sendStudioBookingEmail({
      name: fresh.name,
      phone: fresh.phone,
      email: fresh.email,
      date: fresh.date,
      timeSlot: fresh.timeSlot,
      ticketId: fresh.reference,
      serviceNames,
      amount,
    })
    await logPaymentEvent({
      txRef: fresh.reference,
      bookingId: fresh.id,
      eventType: "studio_email_sent",
      status: "sent",
      message: "Studio copy sent",
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Studio email failed"
    await logPaymentEvent({
      txRef: fresh.reference,
      bookingId: fresh.id,
      eventType: "studio_email_sent",
      status: "error",
      message,
    })
  }

  return { ok: true as const, booking: fresh, alreadyConfirmed: false }
}

function formatVisitDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Blantyre",
  }).format(date)
}
