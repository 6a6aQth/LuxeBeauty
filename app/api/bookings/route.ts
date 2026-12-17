import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { phonesMatch } from '@/lib/phone';
import { heldBookingWhere } from '@/lib/slots';
import { historicalBookingAmount } from '@/lib/money';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');
    const phoneFilter = searchParams.get('phone');
    const referenceFilter = searchParams.get('reference') || searchParams.get('ticketId');

    if (searchParams.get('availability') === '1') {
      const rows = await prisma.booking.findMany({
        where: heldBookingWhere(),
        select: { date: true, timeSlot: true, reference: true, status: true },
      });
      return NextResponse.json(rows);
    }
    
    let whereClause = {};
    
    if (referenceFilter) {
      whereClause = { reference: referenceFilter };
    } else if (!statusFilter || statusFilter === 'successful') {
      whereClause = { status: 'successful' };
    } else if (statusFilter === 'all') {
      whereClause = {};
    } else {
      whereClause = { status: statusFilter };
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc',
      },
      include: referenceFilter ? { payment: { select: { method: true, ids: true, createdAt: true } } } : undefined,
    });

    if (referenceFilter && bookings.length > 0) {
      const booking = bookings[0];
      const serviceIds = booking.services;
      
      const services = await prisma.service.findMany({
        where: {
          id: {
            in: serviceIds
          }
        },
        select: {
          id: true,
          name: true
        }
      });

      const serviceMapping = services.reduce((acc, service) => {
        acc[service.name] = service.id;
        return acc;
      }, {} as Record<string, string>);

      const bookingWithPayment = booking as typeof booking & {
        payment?: { method: string; ids: unknown; createdAt?: Date } | null;
      };
      const paymentIds = bookingWithPayment.payment?.ids as { amount?: number } | null | undefined;
      const paidAmount = historicalBookingAmount({
        storedAmount: paymentIds?.amount,
        method: bookingWithPayment.payment?.method,
        createdAt: bookingWithPayment.payment?.createdAt ?? bookingWithPayment.createdAt,
      });

      const updatedBooking = {
        ...booking,
        payment: bookingWithPayment.payment
          ? { method: bookingWithPayment.payment.method, amount: paidAmount }
          : null,
        services: serviceIds,
        serviceNames: serviceIds.map(id => {
          const service = services.find(s => s.id === id);
          return service ? service.name : id;
        }),
        serviceMapping
      };

      return NextResponse.json([updatedBooking]);
    }

    const matched = phoneFilter
      ? bookings.filter((booking) => phonesMatch(booking.phone, phoneFilter))
      : bookings;
    return NextResponse.json(matched);
  } catch (error) {
    console.error('Failed to fetch bookings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const phoneInput = body?.phone || body?.formData?.phone;
    if (phoneInput) {
      const canonical = canonicalPhone(String(phoneInput));
      if (canonical) {
        const profile = await prisma.customerProfile.findUnique({
          where: { phone: canonical },
        });
        if (profile?.blocked) {
          return NextResponse.json(
            { error: "You Have Been Blocked From Using Lauryn Beauty Studio", blocked: true },
            { status: 403 }
          );
        }
      }
    }
  } catch {}

  // Booking creation is now handled only after payment verification.
  // This endpoint is disabled to prevent duplicate or unpaid bookings.
  return NextResponse.json({ error: 'Booking creation is disabled. Use payment flow.' }, { status: 403 });
} 