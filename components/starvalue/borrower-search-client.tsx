"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight, Loader2, Search, UserPlus, X } from "lucide-react"
import { toast } from "sonner"
import type { PublicUser } from "@/lib/starvalue/types"
import { formatLocalPhone, getInitials, maskNationalId } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"

interface BorrowerListItem extends PublicUser {
  clientCode?: string
  branchName: string
  managerName: string | null
  loansCount: number
  outstandingKES: number
}

export function BorrowerSearchClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [borrowers, setBorrowers] = useState<BorrowerListItem[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (search = "") => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ role: "borrower" })
      if (search.trim()) params.set("q", search.trim())
      const res = await fetch(`/api/sv/users?${params.toString()}`, { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      setBorrowers((json.users || []).filter((u: BorrowerListItem) => u.role === "borrower"))
    } catch {
      toast.error("Unable to load borrowers.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => {
      load(query)
    }, 180)
    return () => clearTimeout(t)
  }, [query, load])

  const activeCount = borrowers.filter((b) => b.status === "active").length
  const scopeText =
    user.role === "admin"
      ? "company-wide"
      : `${branchName || "assigned"} scope`

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Borrowers"
      subtitle={`${borrowers.length} ${borrowers.length === 1 ? "client" : "clients"} in ${scopeText} · ${activeCount} active`}
      action={
        <Link
          href="/manager/borrowers/new"
          className="h-10 px-4 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add borrower</span>
        </Link>
      }
    >
      <div className="space-y-4">
        {/* Single Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone number, National ID, or client code"
            className="w-full h-11 rounded-xl bg-card border border-border pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear borrower search"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Compact Client Rows */}
        {loading ? (
          <div className="py-14 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading borrowers...</span>
          </div>
        ) : borrowers.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-foreground">No borrowers matched your search.</p>
            <p className="text-xs text-muted-foreground">
              Try a different name, phone number, or National ID, or add a new borrower.
            </p>
            <Link
              href="/manager/borrowers/new"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add borrower</span>
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
            {borrowers.map((client) => (
              <Link
                key={client.id}
                href={`/manager/borrowers/${client.id}`}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#EEF3F1] text-[#0E4D45] border border-[#0E4D45]/10 flex items-center justify-center text-xs font-bold shrink-0">
                    {getInitials(client.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {client.name}
                      </span>
                      <StatusText status={client.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums truncate">
                      {formatLocalPhone(client.phone)} · {maskNationalId(client.nationalId)} · {client.branchName} · {client.loansCount} {client.loansCount === 1 ? "loan" : "loans"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
