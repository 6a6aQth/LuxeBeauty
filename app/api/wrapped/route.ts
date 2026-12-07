import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth/session"
import { isWrappedEnabled, loadWrappedForProfile } from "@/lib/wrapped/loader"

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
}

export async function GET() {
  const enabled = await isWrappedEnabled()
  if (!enabled) {
    return NextResponse.json(
      { error: "Wrapped is not currently available." },
      { status: 404, headers: NO_STORE_HEADERS },
    )
  }

  const session = await getSessionUser()
  if (!session.configured) {
    return NextResponse.json(
      { error: "Auth is not configured." },
      { status: 503, headers: NO_STORE_HEADERS },
    )
  }
  if (!session.user) {
    return NextResponse.json(
      { error: "Sign in required." },
      { status: 401, headers: NO_STORE_HEADERS },
    )
  }

  const profile = await prisma.customerProfile.findUnique({
    where: { neonUserId: session.user.id },
    select: { id: true, name: true, phone: true, blocked: true },
  })

  if (!profile) {
    return NextResponse.json(
      { error: "No studio profile for this account." },
      { status: 404, headers: NO_STORE_HEADERS },
    )
  }

  if (profile.blocked) {
    return NextResponse.json(
      { error: "You Have Been Blocked From Using Lauryn Beauty Studio", blocked: true },
      { status: 403, headers: NO_STORE_HEADERS },
    )
  }

  const payload = await loadWrappedForProfile({
    id: profile.id,
    name: profile.name,
    phone: profile.phone,
  })

  return NextResponse.json(payload, { headers: NO_STORE_HEADERS })
}
