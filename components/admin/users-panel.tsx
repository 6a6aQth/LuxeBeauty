"use client"

import { useEffect, useState } from "react"
import { MoreVertical, ShieldAlert, ShieldCheck, Trash2, Ban, PhoneOff, ChevronDown, ChevronUp } from "lucide-react"
import { LuxuryMark } from "@/components/luxury-mark"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

export type AccountRow = {
  id: string
  name: string
  email: string
  phone: string
  blocked: boolean
}

export type BlockedPhoneRow = {
  id: string
  phone: string
  note: string | null
  createdAt: string
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  const letters = parts.map((part) => part[0]?.toUpperCase() ?? "").join("")
  return letters || "?"
}

export function UsersPanel({ adminPassword = "luxe" }: { adminPassword?: string }) {
  const [accounts, setAccounts] = useState<AccountRow[] | null>(null)
  const [blockedPhones, setBlockedPhones] = useState<BlockedPhoneRow[]>([])
  const [blockPhoneInput, setBlockPhoneInput] = useState("")
  const [blockNoteInput, setBlockNoteInput] = useState("")
  const [blockingPhone, setBlockingPhone] = useState(false)
  const [guestModerationOpen, setGuestModerationOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [accountToDelete, setAccountToDelete] = useState<AccountRow | null>(null)
  const [actionInProgress, setActionInProgress] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchAccounts = () => {
    fetch("/api/admin/customers")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load accounts")
        return response.json()
      })
      .then((data) => {
        setAccounts(data)
        setFailed(false)
      })
      .catch(() => {
        setFailed(true)
      })
  }

  const fetchBlockedPhones = () => {
    fetch("/api/admin/blocked-phones")
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBlockedPhones(data)
      })
      .catch(() => {})
  }

  useEffect(() => {
    fetchAccounts()
    fetchBlockedPhones()
  }, [])

  const handleBlockPhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!blockPhoneInput.trim()) return
    setBlockingPhone(true)
    try {
      const res = await fetch("/api/admin/blocked-phones", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          phone: blockPhoneInput.trim(),
          note: blockNoteInput.trim() || undefined,
          adminPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to block phone number")

      setBlockedPhones((prev) => [data, ...prev.filter((item) => item.id !== data.id)])
      setBlockPhoneInput("")
      setBlockNoteInput("")
      toast({
        title: "Phone Number Blocked",
        description: `${data.phone} is now blocked from booking.`,
      })
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to block phone number.",
        variant: "destructive",
      })
    } finally {
      setBlockingPhone(false)
    }
  }

  const handleUnblockPhone = async (entry: BlockedPhoneRow) => {
    setActionInProgress(entry.id)
    try {
      const res = await fetch(`/api/admin/blocked-phones/${entry.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ adminPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to unblock phone number")

      setBlockedPhones((prev) => prev.filter((item) => item.id !== entry.id))
      toast({
        title: "Phone Number Unblocked",
        description: `${entry.phone} can book again.`,
      })
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to unblock phone number.",
        variant: "destructive",
      })
    } finally {
      setActionInProgress(null)
    }
  }

  const handleBlock = async (account: AccountRow) => {
    setActionInProgress(account.id)
    try {
      const res = await fetch(`/api/admin/users/${account.id}/block`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ adminPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to block user")

      setAccounts((prev) =>
        prev
          ? prev.map((a) => (a.id === account.id ? { ...a, blocked: true } : a))
          : null
      )
      toast({
        title: "User Blocked",
        description: `${account.name} has been blocked from booking and logging in.`,
      })
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to block user.",
        variant: "destructive",
      })
    } finally {
      setActionInProgress(null)
    }
  }

  const handleUnblock = async (account: AccountRow) => {
    setActionInProgress(account.id)
    try {
      const res = await fetch(`/api/admin/users/${account.id}/unblock`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ adminPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to unblock user")

      setAccounts((prev) =>
        prev
          ? prev.map((a) => (a.id === account.id ? { ...a, blocked: false } : a))
          : null
      )
      toast({
        title: "User Unblocked",
        description: `${account.name} has been unblocked.`,
      })
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to unblock user.",
        variant: "destructive",
      })
    } finally {
      setActionInProgress(null)
    }
  }

  const handleDelete = async () => {
    if (!accountToDelete) return
    const target = accountToDelete
    setActionInProgress(target.id)
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ adminPassword }),
      })
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to delete user profile")
      }

      setAccounts((prev) => (prev ? prev.filter((a) => a.id !== target.id) : null))
      toast({
        title: "User Deleted",
        description: `Profile for ${target.name} has been permanently deleted. Bookings were kept.`,
      })
      setAccountToDelete(null)
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to delete user.",
        variant: "destructive",
      })
    } finally {
      setActionInProgress(null)
    }
  }

  const blockedAccounts = (accounts ?? []).filter((a) => a.blocked)

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.32em] text-stone-400">Customers</p>
        <h1 className="mt-2 font-serif text-4xl text-stone-900">Users</h1>
        <p className="mt-2 text-sm text-stone-500">
          {accounts ? `${accounts.length} account${accounts.length === 1 ? "" : "s"}` : "Names, emails, and phones."}
        </p>
      </div>

      {/* Expandable Guest Phone Blocking & Blocked List */}
      <div className="rounded-3xl border border-stone-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setGuestModerationOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left hover:bg-stone-50/70 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <PhoneOff className="h-5 w-5 text-red-500 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-lg text-stone-900">Phone Blocking &amp; Blocked List</h2>
                {(blockedAccounts.length + blockedPhones.length) > 0 && (
                  <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700 text-xs">
                    {blockedAccounts.length + blockedPhones.length} blocked
                  </Badge>
                )}
              </div>
              <p className="text-xs text-stone-500 truncate">
                Block guest phone numbers or view and unblock restricted users.
              </p>
            </div>
          </div>
          {guestModerationOpen ? (
            <ChevronUp className="h-4 w-4 text-stone-400 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-stone-400 shrink-0" />
          )}
        </button>

        {guestModerationOpen && (
          <div className="border-t border-stone-100 p-5 sm:p-6 space-y-5 bg-stone-50/40">
            <form onSubmit={handleBlockPhoneSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                type="tel"
                placeholder="Phone (e.g. 0881234567)"
                value={blockPhoneInput}
                onChange={(e) => setBlockPhoneInput(e.target.value)}
                required
                className="bg-white"
              />
              <Input
                type="text"
                placeholder="Optional note (e.g. name or reason)"
                value={blockNoteInput}
                onChange={(e) => setBlockNoteInput(e.target.value)}
                className="bg-white"
              />
              <Button
                type="submit"
                disabled={blockingPhone || !blockPhoneInput.trim()}
                className="bg-stone-900 text-white hover:bg-stone-800"
              >
                {blockingPhone ? "Blocking…" : "Block Phone Number"}
              </Button>
            </form>

            {(blockedAccounts.length > 0 || blockedPhones.length > 0) ? (
              <div className="space-y-2.5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-red-500 font-medium">
                  Restricted Access ({blockedAccounts.length + blockedPhones.length})
                </p>
                <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white max-h-72 overflow-y-auto">
                  {blockedAccounts.map((acc) => (
                    <li key={`acc-${acc.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-stone-900">{acc.name}</span>
                          <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700 text-[10px]">
                            Account
                          </Badge>
                        </div>
                        <p className="text-xs text-stone-500">{acc.phone} · {acc.email}</p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblock(acc)}
                        disabled={actionInProgress === acc.id}
                        className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      >
                        <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                        Unblock
                      </Button>
                    </li>
                  ))}
                  {blockedPhones.map((entry) => (
                    <li key={`phone-${entry.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium text-stone-900">{entry.phone}</span>
                          <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700 text-[10px]">
                            Phone Block
                          </Badge>
                        </div>
                        {entry.note ? (
                          <p className="text-xs text-stone-600 mt-0.5">{entry.note}</p>
                        ) : (
                          <p className="text-xs text-stone-400 mt-0.5">No note</p>
                        )}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblockPhone(entry)}
                        disabled={actionInProgress === entry.id}
                        className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      >
                        <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                        Unblock
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-stone-500">No blocked accounts or phone numbers yet.</p>
            )}
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white">
        {failed ? (
          <p className="px-6 py-16 text-center text-sm text-stone-500">Accounts could not be loaded.</p>
        ) : accounts === null ? (
          <LuxuryMark size="block" label="Loading accounts" />
        ) : accounts.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-stone-500">No accounts yet.</p>
        ) : (
          <div>
            <div className="flex min-w-[44rem] items-center gap-6 border-b border-[#f3d0db] px-5 py-3 text-[11px] uppercase tracking-[0.18em] text-stone-400">
              <span className="w-10 shrink-0" />
              <span className="w-44 shrink-0">Name</span>
              <span className="min-w-0 flex-1">Email</span>
              <span className="w-36 shrink-0">Phone</span>
              <span className="w-24 shrink-0 text-center">Status</span>
              <span className="w-8 shrink-0 sr-only">Menu</span>
            </div>
            <ul>
              {accounts.map((account) => (
                <li
                  key={account.id || account.email}
                  className={`flex min-w-[44rem] items-center gap-6 border-b border-[#f3d0db] px-5 py-3 last:border-b-0 ${
                    account.blocked ? "bg-red-50/40" : ""
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-sm ${
                    account.blocked ? "bg-red-100 text-red-700 font-bold" : "bg-stone-100 text-stone-700"
                  }`}>
                    {initials(account.name)}
                  </span>
                  <div className="w-44 shrink-0">
                    <p className="truncate font-medium text-stone-900">{account.name}</p>
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm text-stone-500">{account.email}</p>
                  <p className="w-36 shrink-0 text-sm text-stone-700">{account.phone}</p>
                  <div className="w-24 shrink-0 text-center">
                    {account.blocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                        <Ban className="h-3 w-3" />
                        Blocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        Active
                      </span>
                    )}
                  </div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="shrink-0 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-50"
                        aria-label={`Menu for ${account.name}`}
                        disabled={actionInProgress === account.id}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-40 p-1.5 shadow-md border-stone-200">
                      {account.blocked ? (
                        <button
                          type="button"
                          onClick={() => handleUnblock(account)}
                          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Unblock
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBlock(account)}
                          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-stone-700 hover:bg-red-50 hover:text-red-700"
                        >
                          <Ban className="h-4 w-4" />
                          Block
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setAccountToDelete(account)}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </PopoverContent>
                  </Popover>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(accountToDelete)} onOpenChange={(open) => !open && setAccountToDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif text-stone-900">Delete Customer Profile</DialogTitle>
            <DialogDescription className="text-sm text-stone-600 mt-2">
              Are you sure you want to delete the profile for{" "}
              <strong className="text-stone-900 font-semibold">{accountToDelete?.name}</strong> (
              {accountToDelete?.phone})?
              <br />
              <br />
              This will permanently delete the customer profile record. Historical booking receipts and
              appointments remain intact, and the customer may register anew with this phone later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAccountToDelete(null)}
              disabled={Boolean(actionInProgress)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleDelete}
              disabled={Boolean(actionInProgress)}
            >
              {actionInProgress ? "Deleting…" : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
