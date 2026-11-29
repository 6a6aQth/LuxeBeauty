import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateCronSecret } from "@/lib/cron-auth"
import { sendMorningReminder, type ReminderBooking } from "@/lib/reminder-email"

export const maxDuration = 60

/**
 * GET /api/reminders/morning
 *
 * Called by cron-job.org at 06:00 UTC (= 08:00 Africa/Blantyre) every Mon–Sat.
 * Sends a warm morning appointment reminder to every customer with a successful
 * booking today (Blantyre-local date).
 *
 * Requires: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(req: NextRequest) {
  const authError = validateCronSecret(req)
  if (authError) return authError

  // Get today's date string in Africa/Blantyre timezone (UTC+2)
  const todayBlantyre = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Blantyre",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())

  console.log(`[reminders/morning] Running for Blantyre date: ${todayBlantyre}`)

  const bookings = await prisma.booking.findMany({
    where: {
      status: "successful",
      date: todayBlantyre,
      email: { not: null },
    },
  })

  if (bookings.length === 0) {
    console.log("[reminders/morning] No bookings with emails found for today.")
    return NextResponse.json({ sent: 0, skipped: 0, errors: 0 })
  }

  // Resolve all unique service IDs to names in one query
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
      await sendMorningReminder(reminderBooking)
      console.log(`[reminders/morning] Sent to ${booking.email} (${booking.reference})`)
      sent++
    } catch (err: any) {
      console.error(`[reminders/morning] Failed for ${booking.email}:`, err?.message)
      errors++
    }
  }

  console.log(`[reminders/morning] Done — sent:${sent} skipped:${skipped} errors:${errors}`)
  return NextResponse.json({ sent, skipped, errors, date: todayBlantyre })
}
