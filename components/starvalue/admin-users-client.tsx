"use client"

import React, { useCallback, useEffect, useState } from "react"
import { Loader2, Plus, Search, ShieldCheck, X } from "lucide-react"
import { toast } from "sonner"
import type { Branch, PublicUser, UserRole } from "@/lib/starvalue/types"
import {
  formatKESCompact,
  formatPhoneDisplay,
  getInitials,
  getRoleLabel,
  KENYAN_COUNTIES,
} from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"
import { BottomSheet } from "./bottom-sheet"
import { ConfirmActionModal } from "./confirm-action-modal"

interface EnrichedUser extends PublicUser {
  branchName: string
  managerName: string | null
  loansCount: number
  outstandingKES: number
  hasOverdue: boolean
}

export function AdminUsersClient({
  user,
  branchName,
  mode = "admin",
}: {
  user: PublicUser
  branchName: string
  mode?: "admin" | "manager"
}) {
  const [users, setUsers] = useState<EnrichedUser[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [managers, setManagers] = useState<Array<{ id: string; name: string; branchId: string | null }>>([])
  const [roleFilter, setRoleFilter] = useState<string>(mode === "manager" ? "borrower" : "all")
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [saving, setSaving] = useState(false)

  // Confirmation guard for status change/suspend
  const [pendingActionTarget, setPendingActionTarget] = useState<{
    id: string
    name: string
    newStatus: "active" | "suspended"
  } | null>(null)

  // New user form state
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [role, setRole] = useState<UserRole>(mode === "manager" ? "borrower" : "loan_manager")
  const [branchId, setBranchId] = useState<string>(user.branchId || "")
  const [county, setCounty] = useState("Nairobi")
  const [nationalId, setNationalId] = useState("")
  const [monthlyTargetKES, setMonthlyTargetKES] = useState("1000000")

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/users", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      setUsers(json.users || [])
      setBranches(json.branches || [])
      setManagers(json.managers || [])
    } catch {
      toast.error("Unable to load directory.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false
    const term = query.trim().toLowerCase()
    if (!term) return true
    return [u.name, u.email, u.phone, u.nationalId, u.branchName, u.managerName]
      .some((value) => value?.toLowerCase().includes(term))
  })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch("/api/sv/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          role: mode === "manager" ? "borrower" : role,
          branchId: branchId || null,
          county,
          nationalId,
          monthlyTargetKES: role === "loan_manager" ? Number(monthlyTargetKES) || 900000 : undefined,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error || "Could not create account.")
        return
      }
      toast.success(`Added ${json.user.name}.`)
      setShowCreate(false)
      setName("")
      setEmail("")
      setPhone("")
      setNationalId("")
      load()
    } catch {
      toast.error("Network error.")
    } finally {
      setSaving(false)
    }
  }

  const updateUser = async (id: string, patch: Record<string, unknown>, successMsg: string) => {
    try {
      const res = await fetch(`/api/sv/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify(patch),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error || "Update failed.")
        return
      }
      toast.success(successMsg)
      load()
    } catch {
      toast.error("Network error.")
    }
  }

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title={mode === "admin" ? "People & Roles" : "My Borrowers"}
      subtitle={
        mode === "admin"
          ? "Manage admins (company-wide), loan officers (field staff), and phone-contactable borrowers."
          : "Track your assigned borrowers, verify Kenyan ID KYC, and onboard new members."
      }
      action={
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{mode === "admin" ? "Add User" : "Add Borrower"}</span>
        </button>
      }
    >
      <div className="space-y-4">
        {mode === "admin" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: "all", label: "All People" },
              { id: "loan_manager", label: "Loan Officers" },
              { id: "borrower", label: "Borrowers" },
              { id: "admin", label: "Admins" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  roleFilter === f.id
                    ? "bg-brand text-white border-brand"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone, email, ID, or branch"
            aria-label="Search people"
            className="w-full h-11 rounded-xl bg-card border border-border pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear people search"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading directory…</span>
          </div>
        ) : (
          filtered.length === 0 ? (
            <div className="rounded-2xl bg-card border border-border p-10 text-center text-sm text-muted-foreground">
              No people matched your search.
            </div>
          ) : <div className="rounded-2xl bg-card border border-border overflow-hidden divide-y divide-border">
            {filtered.map((person) => (
              <div
                key={person.id}
                className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${person.avatarTone}`}
                  >
                    {getInitials(person.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">{person.name}</span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {getRoleLabel(person.role)}
                      </span>
                      <StatusText status={person.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums truncate">
                      {formatPhoneDisplay(person.phone)} · {person.branchName}
                      {person.managerName ? ` · Officer: ${person.managerName}` : ""}
                      {person.role === "loan_manager" && person.monthlyTargetKES
                        ? ` · Target ${formatKESCompact(person.monthlyTargetKES)}`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {person.role === "borrower" && person.kycStatus !== "verified" && (
                    <button
                      type="button"
                      onClick={() =>
                        updateUser(person.id, { kycStatus: "verified" }, `${person.name} KYC verified.`)
                      }
                      className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verify KYC</span>
                    </button>
                  )}
                  {person.role === "borrower" && person.kycStatus === "verified" && (
                    <StatusText status="verified" label="KYC Verified" className="mr-1" />
                  )}
                  {mode === "admin" && person.id !== user.id && (
                    <>
                      <select
                        aria-label={`Role for ${person.name}`}
                        value={person.role}
                        onChange={(e) =>
                          updateUser(
                            person.id,
                            { role: e.target.value },
                            `Role updated for ${person.name}.`,
                          )
                        }
                        className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground cursor-pointer"
                      >
                        <option value="borrower">Borrower</option>
                        <option value="loan_manager">Loan Officer</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingActionTarget({
                            id: person.id,
                            name: person.name,
                            newStatus: person.status === "active" ? "suspended" : "active",
                          })
                        }
                        className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-semibold text-foreground cursor-pointer whitespace-nowrap"
                      >
                        {person.status === "active" ? "Suspend" : "Activate"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add User / Borrower Bottom Sheet Form */}
      <BottomSheet
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title={mode === "admin" ? "Add Star Value Account" : "Onboard New Borrower"}
        subtitle="Complete member details to provision access and assign branch."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Full name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Samuel Kariuki"
              className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Email {role === "borrower" ? "(optional)" : ""}
              </label>
              <input
                type="email"
                required={role !== "borrower"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === "borrower" ? "Optional for contact only" : "name@starvalue.co.ke"}
                className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">M-Pesa Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm tabular-nums"
              />
            </div>
          </div>

          {mode === "admin" && (
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full h-12 rounded-xl border border-border bg-background px-3 text-sm"
                >
                  <option value="loan_manager">Loan Officer</option>
                  <option value="borrower">Borrower</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Branch</label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full h-12 rounded-xl border border-border bg-background px-3 text-sm"
                >
                  <option value="">Unassigned Branch</option>
                  {branches.map((br) => (
                    <option key={br.id} value={br.id}>
                      {br.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">County</label>
              <select
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                className="w-full h-12 rounded-xl border border-border bg-background px-3 text-sm"
              >
                {KENYAN_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">National ID</label>
              <input
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="31234567"
                className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm tabular-nums"
              />
            </div>
          </div>

          {mode === "admin" && role === "loan_manager" && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Monthly Collection Target (KES)
              </label>
              <input
                type="number"
                min={100000}
                value={monthlyTargetKES}
                onChange={(e) => setMonthlyTargetKES(e.target.value)}
                className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm tabular-nums"
              />
            </div>
          )}

          {managers.length > 0 && mode === "admin" && role === "borrower" && (
            <p className="text-xs text-muted-foreground">
              New borrowers are automatically assigned to a loan officer in their branch.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold cursor-pointer disabled:opacity-65 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? "Creating Account…" : "Create Account"}</span>
          </button>
          <p className="text-[11px] text-muted-foreground text-center">
            Initial password defaults to <span className="font-mono text-foreground">StarValue@2026</span>
          </p>
        </form>
      </BottomSheet>

      {/* Confirmation Guard Modal for Account Status Changes */}
      <ConfirmActionModal
        open={Boolean(pendingActionTarget)}
        onClose={() => setPendingActionTarget(null)}
        onConfirm={async () => {
          if (!pendingActionTarget) return
          const { id, name, newStatus } = pendingActionTarget
          setPendingActionTarget(null)
          await updateUser(
            id,
            { status: newStatus },
            `${name} has been ${newStatus === "suspended" ? "suspended" : "reactivated"}.`,
          )
        }}
        title={pendingActionTarget?.newStatus === "suspended" ? "Suspend Account" : "Reactivate Account"}
        description={`Are you sure you want to ${pendingActionTarget?.newStatus} ${pendingActionTarget?.name}? This will affect their portal access immediately.`}
        confirmText={pendingActionTarget?.newStatus === "suspended" ? "Yes, Suspend" : "Yes, Reactivate"}
        variant={pendingActionTarget?.newStatus === "suspended" ? "danger" : "success"}
      />
    </AppShell>
  )
}
