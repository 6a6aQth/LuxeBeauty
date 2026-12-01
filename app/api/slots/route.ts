/**
 * GET /api/slots?date=YYYY-MM-DD
 *
 * Returns the available slots for a specific date.
 * "Available" means: defined for that weekday, NOT in UnavailableDate.timeSlots,
 * and NOT already held by a successful or unexpired-pending booking.
 */
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSlotsForDate } from '@/lib/time-slots';
import { heldBookingWhere } from '@/lib/slots';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get('date');

    if (!dateParam || !/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      return NextResponse.json({ error: 'date param required (YYYY-MM-DD)' }, { status: 400 });
    }

    const date = new Date(`${dateParam}T12:00:00Z`);

    // All regular slots for this weekday
    const regularSlots = getSlotsForDate(date);
    if (regularSlots.length === 0) {
      return NextResponse.json({ slots: [] });
    }

    // Manually blocked slots from admin
    const unavailableRow = await prisma.unavailableDate.findUnique({
      where: { date: dateParam },
      select: { timeSlots: true },
    });
    const manuallyBlocked: string[] = unavailableRow?.timeSlots ?? [];

    // Slots held by existing bookings (successful or pending-within-window)
    const heldBookings = await prisma.booking.findMany({
      where: { date: dateParam, ...heldBookingWhere() },
      select: { timeSlot: true },
    });
    const heldSlotSet = new Set(heldBookings.map((b) => b.timeSlot));

    const slots = regularSlots.filter(
      (slot) => !heldSlotSet.has(slot) && !manuallyBlocked.includes(slot)
    );

    return NextResponse.json({ slots });
  } catch (error) {
    console.error('[api/slots] error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
