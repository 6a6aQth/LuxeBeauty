"use client"

import { forwardRef, useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import { formatMwk } from "@/lib/money"
import { format, parseISO } from "date-fns"
import { Button } from "@/components/ui/animated-download-button"

export type VoucherDetails = {
  voucherId: string
  purchaseAmount: number
  remainingBalance?: number
  recipientName: string
  purchaserName: string
  message?: string | null
  createdAt?: string
}

export const VoucherTicketFace = forwardRef<HTMLDivElement, { details: VoucherDetails }>(
  function VoucherTicketFace({ details }, ref) {
    const siteUrl = typeof window !== "undefined" ? window.location.origin : "https://uat.laurynbeautystudio.com"
    const lookupUrl = `${siteUrl}/gift-voucher/${details.voucherId}`

    return (
      <div
        ref={ref}
        className="relative w-full max-w-[440px] overflow-hidden rounded-3xl shadow-2xl"
        style={{
          background: "linear-gradient(160deg, #1a0a10 0%, #2d1020 40%, #1a0a10 100%)",
          border: "1px solid rgba(244,198,212,0.25)",
        }}
      >
        {/* Top notch */}
        <div className="absolute -top-5 left-1/2 h-10 w-10 -translate-x-1/2 rounded-full bg-neutral-950 border border-neutral-800" />

        {/* Decorative gold shimmer top bar */}
        <div
          className="h-1 w-full"
          style={{ background: "linear-gradient(90deg, transparent, #f4c6d4, #e8a8bc, #f4c6d4, transparent)" }}
        />

        <div className="px-7 pt-8 pb-7 text-center space-y-5">

          {/* Studio Logo — inline luxury typography */}
          <div className="text-center space-y-0.5">
            <div
              className="text-[11px] tracking-[0.45em] font-light text-pink-200/70 uppercase"
            >
              Lauryn
            </div>
            <div
              className="text-[32px] leading-none font-serif italic tracking-wide"
              style={{ color: "#f4c6d4" }}
            >
              luxe
            </div>
            <div className="text-[8px] tracking-[0.35em] text-pink-200/50 uppercase">
              Beauty&nbsp;&nbsp;Studio
            </div>
          </div>

          {/* Official badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-bold tracking-[0.3em] uppercase"
            style={{
              background: "rgba(244,198,212,0.12)",
              border: "1px solid rgba(244,198,212,0.35)",
              color: "#f4c6d4",
            }}
          >
            <span>✦</span>
            <span>Official Gift Voucher</span>
            <span>✦</span>
          </div>

          {/* Gifted Value */}
          <div>
            <p className="text-[9px] uppercase tracking-[0.35em] text-pink-200/50 font-medium mb-1">
              Gifted Value
            </p>
            <p
              className="font-serif text-4xl font-normal tracking-tight leading-none"
              style={{ color: "#ffffff" }}
            >
              {formatMwk(details.purchaseAmount)}
            </p>
            {details.remainingBalance !== undefined && details.remainingBalance !== details.purchaseAmount && (
              <p className="text-xs font-semibold text-pink-300 mt-1.5">
                Remaining: {formatMwk(details.remainingBalance)}
              </p>
            )}
          </div>

          {/* Parchment details card */}
          <div
            className="rounded-2xl p-4 text-left space-y-3"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(244,198,212,0.18)",
              backdropFilter: "blur(4px)",
            }}
          >
            {/* Recipient */}
            <div>
              <span className="block text-[8px] uppercase tracking-[0.3em] font-semibold text-pink-300/60 mb-0.5">
                Presented To
              </span>
              <p className="font-serif text-lg text-white leading-snug">{details.recipientName}</p>
            </div>

            <div
              className="flex items-baseline justify-between pt-2"
              style={{ borderTop: "1px solid rgba(244,198,212,0.14)" }}
            >
              <div>
                <span className="block text-[8px] uppercase tracking-[0.3em] font-semibold text-pink-300/50 mb-0.5">
                  With Love From
                </span>
                <p className="text-sm text-pink-100 font-medium">{details.purchaserName}</p>
              </div>
              {details.createdAt && (
                <span className="text-[9px] text-pink-200/40 font-mono">
                  {format(parseISO(details.createdAt), "dd MMM yyyy")}
                </span>
              )}
            </div>

            {details.message && (
              <div
                className="rounded-xl p-3 mt-1"
                style={{
                  background: "rgba(244,198,212,0.08)",
                  border: "1px solid rgba(244,198,212,0.14)",
                }}
              >
                <p className="font-serif italic text-xs text-pink-200/80 leading-relaxed">
                  &ldquo;{details.message}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Perforated divider */}
          <div className="relative flex items-center justify-center py-1">
            <div className="absolute -left-7 h-5 w-5 rounded-full bg-neutral-950 border border-neutral-800" style={{ marginLeft: "-2px" }} />
            <div
              className="w-full border-t border-dashed"
              style={{ borderColor: "rgba(244,198,212,0.25)" }}
            />
            <div className="absolute -right-7 h-5 w-5 rounded-full bg-neutral-950 border border-neutral-800" style={{ marginRight: "-2px" }} />
          </div>

          {/* QR Code section */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="p-3 rounded-2xl"
              style={{
                background: "#ffffff",
                boxShadow: "0 0 24px rgba(244,198,212,0.3)",
              }}
            >
              <QRCodeSVG
                value={lookupUrl}
                size={128}
                level="M"
                includeMargin={false}
                fgColor="#1a0a10"
              />
            </div>

            <p
              className="font-mono text-sm font-bold tracking-[0.28em]"
              style={{ color: "#f4c6d4" }}
            >
              {details.voucherId}
            </p>

            <div className="max-w-[280px] text-center space-y-1.5">
              <p className="text-[10px] text-pink-200/60 leading-snug">
                Scan to view live balance & book your appointment
              </p>
              <div
                className="rounded-xl px-3 py-2 text-[9px] leading-relaxed"
                style={{
                  background: "rgba(244,198,212,0.1)",
                  border: "1px solid rgba(244,198,212,0.2)",
                  color: "#f4c6d4",
                }}
              >
                <strong>Important:</strong> Contact the studio at least{" "}
                <strong>24 hours in advance</strong> to reserve your appointment slot.
                Call <strong>0997940419</strong>.
              </div>
            </div>
          </div>
        </div>

        {/* Gold shimmer bottom bar */}
        <div
          className="h-1 w-full"
          style={{ background: "linear-gradient(90deg, transparent, #f4c6d4, #e8a8bc, #f4c6d4, transparent)" }}
        />

        {/* Bottom notch */}
        <div className="absolute -bottom-5 left-1/2 h-10 w-10 -translate-x-1/2 rounded-full bg-neutral-950 border border-neutral-800" />
      </div>
    )
  }
)

export async function downloadVoucherTicketPng(node: HTMLElement, voucherId: string) {
  const { default: html2canvas } = await import("html2canvas")
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: "#1a0a10" })
  const link = document.createElement("a")
  link.href = canvas.toDataURL("image/png")
  link.download = `gift-voucher-${voucherId}.png`
  link.click()
}

export function VoucherTicket({ details }: { details: VoucherDetails }) {
  const ticketRef = useRef<HTMLDivElement>(null)

  return (
    <div className="flex flex-col items-center">
      <VoucherTicketFace ref={ticketRef} details={details} />
      <div className="mt-6 flex justify-center">
        <Button
          onClick={() => ticketRef.current && downloadVoucherTicketPng(ticketRef.current, details.voucherId)}
          className="bg-white/10 text-pink-200 hover:bg-white/20 border border-pink-500/30"
        >
          Download Voucher (PNG)
        </Button>
      </div>
    </div>
  )
}
