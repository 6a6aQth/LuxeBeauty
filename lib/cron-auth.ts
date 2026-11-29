import { NextRequest, NextResponse } from "next/server"

/**
 * Validates the CRON_SECRET Bearer token from the request Authorization header.
 * Returns a NextResponse error if invalid, or null if the request is authorized.
 */
export function validateCronSecret(req: NextRequest): NextResponse | null {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.error("[cron-auth] CRON_SECRET env var is not set — cron routes are unavailable")
    return NextResponse.json(
      { error: "CRON_SECRET is not configured on this server." },
      { status: 503 }
    )
  }
  const auth = req.headers.get("authorization") ?? ""
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : ""
  if (token !== secret) {
    console.warn("[cron-auth] Unauthorized cron request — invalid or missing Bearer token")
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    )
  }
  return null
}
