"use client"

import React, { useState } from "react"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import type { PublicUser } from "@/lib/starvalue/types"
import { getInitials, KENYAN_COUNTIES } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"
import { PWAInstallButton } from "@/components/pwa-install-button"

export function BorrowerProfileClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone)
  const [county, setCounty] = useState(user.county || "Nairobi")
  const [nationalId, setNationalId] = useState(user.nationalId || "")
  const [occupation, setOccupation] = useState(user.occupation || "")
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/sv/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({ name, phone, county, nationalId, occupation }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not update profile.")
        return
      }
      toast.success("Profile updated.")
    } catch {
      toast.error("Network error.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Profile & App"
      subtitle="Keep your M-Pesa phone number and Kenyan National ID up to date."
    >
      <div className="max-w-xl space-y-5">
        <div className="rounded-2xl bg-card border border-border p-5 flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold shrink-0 ${user.avatarTone}`}
          >
            {getInitials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-foreground truncate">{user.name}</h2>
            <p className="text-xs text-muted-foreground truncate">{user.email} · {branchName}</p>
            <div className="mt-1">
              <StatusText status={user.kycStatus} label={user.kycStatus === "verified" ? "KYC Verified" : `KYC: ${user.kycStatus}`} />
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="rounded-2xl bg-card border border-border p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Full name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">M-Pesa Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kenyan National ID</label>
              <input
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">County</label>
              <select
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                className="w-full h-11 rounded-xl border border-border bg-background px-3 text-sm"
              >
                {KENYAN_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Occupation</label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-11 rounded-xl bg-[#0B1F3A] dark:bg-emerald-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? "Saving…" : "Save Changes"}</span>
          </button>
        </form>

        <div className="rounded-2xl bg-card border border-border p-5 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground">Mobile App</p>
          <PWAInstallButton variant="menu" />
        </div>
      </div>
    </AppShell>
  )
}
