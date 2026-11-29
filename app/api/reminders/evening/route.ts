import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateCronSecret } from "@/lib/cron-auth"
import { sendEveningReminder, type ReminderBooking } from "@/lib/reminder-email"

export const maxDuration = 60

/**
 * GET /api/reminders/evening
 *
 * Called by cron-job.org at 17:00 UTC (= 19:00 Africa/Blantyre) every Mon–Sat.
 * Sends an elegant evening reminder to customers whose appointment is TOMORROW
 * (Blantyre-local date). This gives them a heads-up the evening before.
 *
 * Requires: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(req: NextRequest) {
  const authError = validateCronSecret(req)
  if (authError) return authError

  // Get TOMORROW's date string in Africa/Blantyre timezone
  const todayParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Blantyre",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  const [y, m, d] = todayParts.split("-").map(Number)
  const tomorrowDate = new Date(Date.UTC(y, m - 1, d + 1, 12, 0, 0))
  const tomorrowBlantyre = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Blantyre",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(tomorrowDate)

  console.log(`[reminders/evening] Running for Blantyre tomorrow date: ${tomorrowBlantyre}`)

  const bookings = await prisma.booking.findMany({
    where: {
      status: "successful",
      date: tomorrowBlantyre,
      email: { not: null },
    },
  })

  if (bookings.length === 0) {
    console.log("[reminders/evening] No bookings with emails found for tomorrow.")
    return NextResponse.json({ sent: 0, skipped: 0, errors: 0 })
  }

  // Resolve service names
  const allServiceIds = Array.from(new Set(bookings.flatMap((b) => b.services)))
  const serviceRows = await prisma.service.findMany({
    where: { id: { in: allServiceIds } },
    select: { id: true, name: true },
  })
  const serviceMap = new Map(serviceRows.map((s) => [s.id, s.name]))

  let sent = 0
  let skipped = 0
  let errors = 0

  for (const booking of bookings) {
    if (!booking.email) {
      skipped++
      continue
    }

    const serviceNames = booking.services.map((id) => serviceMap.get(id) ?? id)

    const reminderBooking: ReminderBooking = {
      name: booking.name,
      email: booking.email,
      date: booking.date,
      timeSlot: booking.timeSlot,
      services: serviceNames,
      reference: booking.reference,
    }

    try {
      await sendEveningReminder(reminderBooking)
      console.log(`[reminders/evening] Sent to ${booking.email} (${booking.reference})`)
      sent++
    } catch (err: any) {
      console.error(`[reminders/evening] Failed for ${booking.email}:`, err?.message)
      errors++
    }
  }

  console.log(`[reminders/evening] Done — sent:${sent} skipped:${skipped} errors:${errors}`)
  return NextResponse.json({ sent, skipped, errors, date: tomorrowBlantyre })
}
