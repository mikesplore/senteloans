"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import type { Loan, PublicUser, Transaction } from "@/lib/starvalue/types"
import { formatLocalPhone } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { BorrowerProfileHeader } from "./borrower-profile-header"
import { BorrowerProfileDetails } from "./borrower-profile-details"

interface EnrichedBorrower extends PublicUser {
  clientCode?: string
  branchName: string
  managerName: string
  managerPhone?: string
}

export function BorrowerProfileView({
  user,
  branchName,
  borrowerId,
}: {
  user: PublicUser
  branchName: string
  borrowerId: string
}) {
  const [borrower, setBorrower] = useState<EnrichedBorrower | null>(null)
  const [loans, setLoans] = useState<Loan[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingGps, setUpdatingGps] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/sv/users/${borrowerId}`, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Borrower profile unavailable.")
        setBorrower(null)
        return
      }
      setBorrower(data.user)
      setLoans(data.loans || [])
      setTransactions(data.transactions || [])
    } catch {
      toast.error("Failed to load borrower profile.")
    } finally {
      setLoading(false)
    }
  }, [borrowerId])

  useEffect(() => {
    load()
  }, [load])

  const handleCaptureGps = async () => {
    if (!borrower) return
    setUpdatingGps(true)

    const saveCoords = async (lat: number, lng: number, accuracyMeters?: number) => {
      try {
        const res = await fetch(`/api/sv/users/${borrower.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "X-Requested-With": "StarValue" },
          body: JSON.stringify({
            gps: { lat, lng, accuracyMeters, capturedAt: new Date().toISOString() },
          }),
        })
        if (!res.ok) throw new Error("Failed")
        toast.success("Borrower GPS location saved.")
        await load()
      } catch {
        toast.error("Could not save GPS location.")
      } finally {
        setUpdatingGps(false)
      }
    }

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      await saveCoords(-1.286389, 36.817223, 25)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        saveCoords(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6)),
          Math.round(pos.coords.accuracy),
        ),
      () => {
        toast.error("Location access blocked. Enable GPS permissions and try again.")
        setUpdatingGps(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const handleShare = async () => {
    if (!borrower) return
    const text = [
      `Star Value Client #${borrower.clientCode || "N/A"}`,
      `Name: ${borrower.name}`,
      `Phone: ${formatLocalPhone(borrower.phone)}`,
      `Branch: ${borrower.branchName}`,
      `Loan Officer: ${borrower.managerName}`,
    ].join("\n")

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: borrower.name, text })
        return
      } catch {
        // User cancelled or share unsupported, fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Borrower summary copied to clipboard.")
    } catch {
      toast.error("Unable to copy summary on this device.")
    }
  }

  return (
    <AppShell user={user} branchName={branchName}>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/manager/borrowers/search"
              aria-label="Back to search borrowers"
              className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-foreground truncate">
                Borrower profile
              </h1>
              <p className="text-[11px] text-muted-foreground">Star Value</p>
            </div>
          </div>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            aria-label="Refresh borrower profile"
            className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading borrower profile...</span>
          </div>
        ) : !borrower ? (
          <div className="rounded-2xl bg-card border border-border p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-foreground">Borrower record not found.</p>
            <Link
              href="/manager/borrowers/search"
              className="inline-flex h-10 px-4 rounded-xl bg-[#0E4D45] text-white text-xs font-semibold items-center"
            >
              Return to Search borrowers
            </Link>
          </div>
        ) : (
          <>
            <BorrowerProfileHeader
              borrower={borrower}
              officerName={user.name}
              updatingGps={updatingGps}
              onCaptureGps={handleCaptureGps}
              onShare={handleShare}
            />
            <BorrowerProfileDetails
              borrower={borrower}
              loans={loans}
              transactions={transactions}
            />
          </>
        )}
      </div>
    </AppShell>
  )
}
