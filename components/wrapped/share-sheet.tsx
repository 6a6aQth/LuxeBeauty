"use client"

import { useRef, useState } from "react"
import html2canvas from "html2canvas"
import { Download, Share2, X } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { LuxuryMark } from "@/components/luxury-mark"
import { WRAPPED_MEDIA } from "@/lib/wrapped/assets"
import type { WrappedPayload } from "@/lib/wrapped/types"

export type ShareCardKind = "summary" | "count" | "favourite" | "hours" | "persona" | "oops"

export function ShareSheet({
  open,
  onClose,
  payload,
  initialCard = "summary",
}: {
  open: boolean
  onClose: () => void
  payload: WrappedPayload
  initialCard?: ShareCardKind
}) {
  const [cardKind, setCardKind] = useState<ShareCardKind>(initialCard)
  const [includeName, setIncludeName] = useState(false)
  const [status, setStatus] = useState<"idle" | "preparing" | "saved" | "error">("idle")
  const exportRef = useRef<HTMLDivElement | null>(null)

  if (!open) return null
  const { stats } = payload

  const availableCards: { id: ShareCardKind; label: string }[] = [
    { id: "summary", label: "Summary" },
    { id: "count", label: "Visits" },
    ...(stats.favouriteService ? [{ id: "favourite" as const, label: "Favourite" }] : []),
    ...(stats.hours ? [{ id: "hours" as const, label: "Hours" }] : []),
    ...(stats.persona ? [{ id: "persona" as const, label: "Glow Title" }] : []),
    ...(initialCard === "oops" && stats.oopsCount > 0
      ? [{ id: "oops" as const, label: "Oops Story" }]
      : []),
  ]

  async function handleShareOrDownload() {
    if (!exportRef.current) return
    setStatus("preparing")
    try {
      const canvas = await html2canvas(exportRef.current, {
        width: 1080,
        height: 1920,
        scale: 1,
        useCORS: true,
        backgroundColor: "#050507",
      })
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png"),
      )
      if (!blob) throw new Error("Failed to encode image")

      const filename = `lauryn-wrapped-${cardKind}.png`
      const file = new File([blob], filename, { type: "image/png" })
      const shareUrl =
        typeof window !== "undefined" ? window.location.origin : "https://laurynbeautystudio.com"

      if (
        typeof navigator !== "undefined" &&
        "share" in navigator &&
        "canShare" in navigator &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: "Lauryn Beauty Studio Wrapped",
          url: shareUrl,
        })
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
      }
      setStatus("saved")
    } catch {
      setStatus("error")
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wrapped-share-title"
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-stone-700 bg-[#0b0b0f] p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="wrapped-share-title" className="font-serif text-2xl">
            Share your Wrapped
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share sheet"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs text-stone-400">
          1080×1920 story graphic. Phone, email, dates, spend, and photos are never included.
        </p>

        {/* Card selector */}
        <div className="mt-4 flex flex-wrap gap-2">
          {availableCards.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCardKind(c.id)
                setStatus("idle")
              }}
              className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                cardKind === c.id
                  ? "bg-[#e91e63] text-white"
                  : "bg-white/10 text-stone-300 hover:bg-white/20"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Privacy name toggle (default OFF) */}
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-stone-800 bg-white/5 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-white">Include my name</p>
            <p className="text-xs text-stone-400">First name only ({payload.firstName})</p>
          </div>
          <Switch
            checked={includeName}
            onCheckedChange={setIncludeName}
            aria-label="Include my first name on share card"
          />
        </div>

        {/* Action button */}
        <div className="mt-6">
          <button
            type="button"
            disabled={status === "preparing"}
            onClick={handleShareOrDownload}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform active:scale-[0.97] disabled:opacity-70"
          >
            {status === "preparing" ? (
              <>
                <LuxuryMark variant="inline" size="button" tone="paper" />
                <span>Preparing your story…</span>
              </>
            ) : status === "saved" ? (
              <>
                <Download className="h-4 w-4 text-[#e91e63]" />
                <span>Saved. Go show them.</span>
              </>
            ) : status === "error" ? (
              <span>Could not create image — tap to retry</span>
            ) : (
              <>
                <Share2 className="h-4 w-4 text-[#e91e63]" />
                <span>Share or Download PNG</span>
              </>
            )}
          </button>
        </div>

        {/* Off-screen 1080x1920 render target for html2canvas */}
        <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden="true">
          <div
            ref={exportRef}
            style={{
              width: 1080,
              height: 1920,
              background:
                cardKind === "oops"
                  ? "linear-gradient(160deg, #b0134a 0%, #e91e63 50%, #7f0c34 100%)"
                  : "linear-gradient(165deg, #09090c 0%, #050507 55%, #16161d 100%)",
              color: "#ffffff",
              padding: "110px 90px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p
                style={{
                  fontSize: 24,
                  letterSpacing: "0.32em",
                  textTransform: "uppercase",
                  color: "#d4d4d8",
                }}
              >
                LAURYN LUXE · WRAPPED
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={WRAPPED_MEDIA.logo}
                alt=""
                style={{ height: 76, width: 76, borderRadius: 999, objectFit: "cover" }}
              />
            </div>

            <div>
              {includeName && (
                <p style={{ fontSize: 38, color: "#f472b6", marginBottom: 20 }}>
                  {payload.firstName}&apos;s Beauty Story
                </p>
              )}

              {cardKind === "summary" && (
                <div>
                  <h2
                    className="font-serif"
                    style={{ fontSize: 92, lineHeight: 1.04, marginBottom: 48 }}
                  >
                    {stats.persona?.title ?? "Your Lauryn Wrapped"}
                  </h2>
                  <div style={{ display: "grid", gap: 36, fontSize: 40, color: "#e4e4e7" }}>
                    <div>
                      <span style={{ color: "#f472b6", fontWeight: 700 }}>
                        {stats.appointmentCount}
                      </span>{" "}
                      appointments · {stats.yearsLabel}
                    </div>
                    {stats.favouriteService && (
                      <div>
                        Favourite:{" "}
                        <strong style={{ color: "#ffffff" }}>{stats.favouriteService.name}</strong>
                      </div>
                    )}
                    {stats.hours && (
                      <div>
                        Time in luxury:{" "}
                        <strong style={{ color: "#ffffff" }}>{stats.hours.formatted}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {cardKind === "count" && (
                <div>
                  <p style={{ fontSize: 36, color: "#d4d4d8", letterSpacing: "0.18em" }}>
                    APPOINTMENTS SO FAR
                  </p>
                  <div className="font-serif" style={{ fontSize: 240, lineHeight: 1, color: "#f472b6" }}>
                    {stats.appointmentCount}
                  </div>
                  <p style={{ fontSize: 44, marginTop: 24 }}>{stats.yearsLabel}</p>
                </div>
              )}

              {cardKind === "favourite" && stats.favouriteService && (
                <div>
                  <p style={{ fontSize: 34, color: "#d4d4d8", letterSpacing: "0.2em" }}>
                    MY SIGNATURE PICK
                  </p>
                  <h2 className="font-serif" style={{ fontSize: 108, lineHeight: 1.05, marginTop: 24 }}>
                    {stats.favouriteService.name}
                  </h2>
                  <p style={{ fontSize: 40, color: "#f472b6", marginTop: 28 }}>
                    {stats.favouriteService.subline}
                  </p>
                </div>
              )}

              {cardKind === "hours" && stats.hours && (
                <div>
                  <p style={{ fontSize: 34, color: "#d4d4d8", letterSpacing: "0.2em" }}>
                    PURE LUXURY
                  </p>
                  <h2 className="font-serif" style={{ fontSize: 120, lineHeight: 1.05, marginTop: 24 }}>
                    {stats.hours.formatted}
                  </h2>
                </div>
              )}

              {cardKind === "persona" && stats.persona && (
                <div>
                  <p style={{ fontSize: 34, color: "#f472b6", letterSpacing: "0.2em" }}>
                    MY GLOW TITLE
                  </p>
                  <h2 className="font-serif" style={{ fontSize: 112, lineHeight: 1.04, marginTop: 24 }}>
                    {stats.persona.title}
                  </h2>
                  <p style={{ fontSize: 38, color: "#e4e4e7", marginTop: 28 }}>
                    {stats.persona.reason}
                  </p>
                </div>
              )}

              {cardKind === "oops" && (
                <div>
                  <p style={{ fontSize: 34, color: "#fce7f3", letterSpacing: "0.2em" }}>
                    A SMALL CONFESSION
                  </p>
                  <h2 className="font-serif" style={{ fontSize: 88, lineHeight: 1.06, marginTop: 24 }}>
                    We spilled the polish {stats.oopsCount}{" "}
                    {stats.oopsCount === 1 ? "time" : "times"} — and you still kept coming back. 💅
                  </h2>
                </div>
              )}
            </div>

            <div
              style={{
                borderTop: "1px solid rgba(255,255,255,0.2)",
                paddingTop: 32,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 28,
                color: "#a1a1aa",
              }}
            >
              <span>laurynbeautystudio.com</span>
              <span>Blantyre, Malawi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
