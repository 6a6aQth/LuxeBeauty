"use client"

import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/hooks/use-toast"

export function WrappedToggleCard({ adminPassword }: { adminPassword: string }) {
  const [enabled, setEnabled] = useState<boolean>(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    fetch("/api/admin/wrapped", {
      headers: { "x-admin-password": adminPassword },
    })
      .then((res) => (res.ok ? res.json() : { wrappedEnabled: false }))
      .then((data) => {
        if (active) setEnabled(Boolean(data.wrappedEnabled))
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [adminPassword])

  async function handleToggle(next: boolean) {
    setSaving(true)
    const prev = enabled
    setEnabled(next)
    try {
      const res = await fetch("/api/admin/wrapped", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ enabled: next }),
      })
      if (!res.ok) throw new Error("Failed")
      const data = await res.json()
      setEnabled(Boolean(data.wrappedEnabled))
      toast({
        title: next ? "Lauryn Wrapped is now live" : "Lauryn Wrapped is hidden",
        description: next
          ? "Customers can now see the Wrapped teaser and open their story."
          : "All Wrapped entry points and routes are hidden from customers.",
      })
    } catch {
      setEnabled(prev)
      toast({
        title: "Could not update Wrapped",
        description: "Check your database connection or try again.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-[#e7b4c4]">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">Lauryn Beauty Studio Wrapped</p>
          <p className="text-xs text-stone-500">
            {enabled
              ? "Live on the homepage, /account, and /wrapped. No notifications are sent automatically."
              : "Hidden everywhere on the site until you switch it on."}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 self-end sm:self-center">
        <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
          {loading ? "Checking…" : enabled ? "Live" : "Off"}
        </span>
        <Switch
          checked={enabled}
          disabled={loading || saving}
          onCheckedChange={handleToggle}
          aria-label="Toggle Lauryn Beauty Studio Wrapped"
        />
      </div>
    </div>
  )
}
