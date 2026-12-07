import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { checkAdminAuth } from "@/lib/admin-auth"

export async function GET(req: NextRequest) {
  if (!checkAdminAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    const settings = await prisma.siteSettings.findFirst({
      select: { wrappedEnabled: true },
    })
    return NextResponse.json({ wrappedEnabled: Boolean(settings?.wrappedEnabled) })
  } catch (error) {
    console.error("Error reading Wrapped status:", error)
    return NextResponse.json({ wrappedEnabled: false })
  }
}

export async function PATCH(req: NextRequest) {
  let body: { enabled?: boolean; password?: string } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  if (!checkAdminAuth(req, body.password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "Missing boolean 'enabled'" }, { status: 400 })
  }

  try {
    const existing = await prisma.siteSettings.findFirst()
    if (existing) {
      const updated = await prisma.siteSettings.update({
        where: { id: existing.id },
        data: { wrappedEnabled: body.enabled },
        select: { wrappedEnabled: true },
      })
      return NextResponse.json({ wrappedEnabled: updated.wrappedEnabled })
    }
    const created = await prisma.siteSettings.create({
      data: { priceListUrl: "/Prices-List.png", wrappedEnabled: body.enabled },
      select: { wrappedEnabled: true },
    })
    return NextResponse.json({ wrappedEnabled: created.wrappedEnabled })
  } catch (error) {
    console.error("Error updating Wrapped status:", error)
    return NextResponse.json({ error: "Failed to update Wrapped setting" }, { status: 500 })
  }
}
