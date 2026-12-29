"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Loader2, Search, X } from "lucide-react"
import { toast } from "sonner"
import type { PublicUser } from "@/lib/starvalue/types"
import { formatKES } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { MpesaStkModal } from "./mpesa-stk-modal"
import { ConfirmActionModal } from "./confirm-action-modal"
import { LoanDetailSheet, type EnrichedLoan } from "./loan-detail-sheet"
import { LoanListRow } from "./loan-list-row"

export function LoansWorkspaceClient({
  user,
  branchName,
  title,
  subtitle,
}: {
  user: PublicUser
  branchName: string
  title: string
  subtitle: string
}) {
  const [loans, setLoans] = useState<EnrichedLoan[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [actingId, setActingId] = useState<string | null>(null)
  const [selectedLoan, setSelectedLoan] = useState<EnrichedLoan | null>(null)
  const [payLoan, setPayLoan] = useState<EnrichedLoan | null>(null)
  const [confirmAction, setConfirmAction] = useState<{
    id: string
    code: string
    action: "approve" | "reject" | "disburse"
    borrowerName: string
  } | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/loans", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      setLoans(json.loans || [])
    } catch {
      toast.error("Unable to load loans.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const counts = useMemo(() => {
    const map = { all: loans.length, pending: 0, approved: 0, active: 0, overdue: 0, repaid: 0 }
    for (const l of loans) {
      if (l.status in map) map[l.status as keyof typeof map] += 1
    }
    return map
  }, [loans])

  const filtered = useMemo(() => {
    return loans.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false
      if (!query.trim()) return true
      const q = query.trim().toLowerCase()
      return (
        l.code.toLowerCase().includes(q) ||
        l.borrowerName.toLowerCase().includes(q) ||
        l.productName.toLowerCase().includes(q) ||
        l.branchName.toLowerCase().includes(q)
      )
    })
  }, [loans, statusFilter, query])

  const filteredOpenBalanceKES = useMemo(
    () =>
      filtered
        .filter((l) => l.status === "active" || l.status === "overdue")
        .reduce((sum, l) => sum + l.outstandingKES, 0),
    [filtered],
  )

  const executeAction = async (id: string, action: "approve" | "reject" | "disburse") => {
    setActingId(id)
    try {
      const res = await fetch(`/api/sv/loans/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-Requested-With": "StarValue" },
        body: JSON.stringify({ action }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error || "Action failed.")
        return
      }
      toast.success(
        action === "approve"
          ? "Loan approved for B2C disbursement."
          : action === "disburse"
            ? "Funds sent via M-Pesa B2C."
            : "Loan declined.",
      )
      setSelectedLoan(null)
      load()
    } catch {
      toast.error("Network error.")
    } finally {
      setActingId(null)
    }
  }

  const statuses = [
    { id: "all", label: "All", count: counts.all },
    { id: "pending", label: "Pending", count: counts.pending },
    { id: "approved", label: "Approved", count: counts.approved },
    { id: "active", label: "Active", count: counts.active },
    { id: "overdue", label: "Overdue", count: counts.overdue },
    { id: "repaid", label: "Repaid", count: counts.repaid },
  ]

  const queueAction = (loan: EnrichedLoan, action: "approve" | "reject" | "disburse") => {
    setSelectedLoan(null)
    setConfirmAction({
      id: loan.id,
      code: loan.code,
      action,
      borrowerName: loan.borrowerName,
    })
  }

  return (
    <AppShell user={user} branchName={branchName} title={title} subtitle={subtitle}>
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Search borrower, loan code, branch, or product..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-11 rounded-xl border border-border bg-card pl-10 pr-9 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/20 focus:border-[#0E4D45]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="w-7 h-7 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {statuses.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`h-10 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border tabular-nums ${
                  statusFilter === s.id
                    ? "bg-[#0E4D45] text-white border-[#0E4D45]"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {s.label} ({s.count})
              </button>
            ))}
          </div>
        </div>

        {!loading && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums px-0.5">
            <span>
              Showing <strong className="text-foreground">{filtered.length}</strong> of{" "}
              <strong className="text-foreground">{loans.length}</strong> loans in{" "}
              {user.role === "admin" ? "All Branches" : branchName}
            </span>
            <span>
              Filtered open balance:{" "}
              <strong className="text-foreground">{formatKES(filteredOpenBalanceKES)}</strong>
            </span>
          </div>
        )}

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading loan portfolio...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border py-14 text-center text-sm text-muted-foreground">
            No loans match the selected filters.
          </div>
        ) : (
          <div className="rounded-2xl bg-card border border-border overflow-hidden divide-y divide-border">
            {filtered.map((loan) => (
              <LoanListRow
                key={loan.id}
                loan={loan}
                acting={actingId === loan.id}
                onSelect={setSelectedLoan}
                onCollect={setPayLoan}
                onAction={queueAction}
              />
            ))}
          </div>
        )}
      </div>

      <LoanDetailSheet
        loan={selectedLoan}
        onClose={() => setSelectedLoan(null)}
        onCollect={(loan) => {
          setSelectedLoan(null)
          setPayLoan(loan)
        }}
        onAction={queueAction}
      />

      <ConfirmActionModal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={async () => {
          if (!confirmAction) return
          const { id, action } = confirmAction
          setConfirmAction(null)
          await executeAction(id, action)
        }}
        title={
          confirmAction?.action === "approve"
            ? "Approve Loan"
            : confirmAction?.action === "disburse"
              ? "Disburse via M-Pesa B2C"
              : "Decline Loan"
        }
        description={
          confirmAction
            ? confirmAction.action === "approve"
              ? `Approve loan ${confirmAction.code} for ${confirmAction.borrowerName}? This marks the loan ready for M-Pesa B2C payout.`
              : confirmAction.action === "disburse"
                ? `Send funds via M-Pesa B2C directly to ${confirmAction.borrowerName}'s registered phone?`
                : `Decline loan application ${confirmAction.code} for ${confirmAction.borrowerName}?`
            : ""
        }
        confirmText={
          confirmAction?.action === "approve"
            ? "Approve loan"
            : confirmAction?.action === "disburse"
              ? "Disburse B2C"
              : "Decline loan"
        }
        variant={confirmAction?.action === "reject" ? "danger" : "primary"}
      />

      {payLoan && (
        <MpesaStkModal
          open={Boolean(payLoan)}
          onClose={() => setPayLoan(null)}
          onSuccess={() => load()}
          loanId={payLoan.id}
          loanCode={payLoan.code}
          borrowerName={payLoan.borrowerName}
          defaultAmountKES={Math.min(payLoan.monthlyPaymentKES, payLoan.outstandingKES)}
          maxAmountKES={payLoan.outstandingKES}
          defaultPhone={payLoan.borrowerPhone}
          allowManualMethods
        />
      )}
    </AppShell>
  )
}
