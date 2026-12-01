import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { checkAdminAuth } from "@/lib/admin-auth"

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json().catch(() => ({}))
    const { adminPassword } = body as { adminPassword?: string }

    if (!checkAdminAuth(req, adminPassword)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!id) {
      return NextResponse.json({ error: "Blocked phone ID is required" }, { status: 400 })
    }

    await prisma.blockedPhone.delete({
      where: { id },
    })

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error("[api/admin/blocked-phones] DELETE error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to unblock phone number" },
      { status: 500 }
    )
  }
}
