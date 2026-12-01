import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { checkAdminAuth } from "@/lib/admin-auth"
import { canonicalPhone } from "@/lib/phone"

export async function GET() {
  try {
    const blockedPhones = await prisma.blockedPhone.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(blockedPhones)
  } catch (error) {
    console.error("[api/admin/blocked-phones] GET error:", error)
    return NextResponse.json({ error: "Failed to load blocked phone numbers" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { phone: rawPhone, note, adminPassword } = body as {
      phone?: string
      note?: string
      adminPassword?: string
    }

    if (!checkAdminAuth(req, adminPassword)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const phone = canonicalPhone(String(rawPhone ?? ""))
    if (!phone) {
      return NextResponse.json(
        { error: "Enter a valid Malawi (08.../09...) or +international phone number." },
        { status: 400 }
      )
    }

    const cleanNote = typeof note === "string" && note.trim() ? note.trim() : null

    const record = await prisma.blockedPhone.upsert({
      where: { phone },
      update: { ...(cleanNote !== null ? { note: cleanNote } : {}) },
      create: { phone, note: cleanNote },
    })

    return NextResponse.json(record, { status: 201 })
  } catch (error: any) {
    console.error("[api/admin/blocked-phones] POST error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to block phone number" },
      { status: 500 }
    )
  }
}
