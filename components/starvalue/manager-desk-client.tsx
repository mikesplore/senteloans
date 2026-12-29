"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { FilePlus2, Loader2, Search, UserPlus } from "lucide-react"
import { toast } from "sonner"
import type { PublicUser } from "@/lib/starvalue/types"
import { formatKES, getRoleLabel, getTimeGreeting } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { ConfirmActionModal } from "./confirm-action-modal"
import { ManagerDeskReports } from "./manager-desk-reports"
import {
  ManagerDeskMetricStrip,
  ManagerPendingQueue,
  type ManagerLoanQueueItem,
} from "./manager-desk-metrics"

interface ManagerOverviewData {
  scopeLabel?: string
  kpis: {
    assignedPortfolioKES: number
    openLoansCount: number
    activeOnlyLoansCount: number
    disbursedLoansCount: number
    totalDisbursedKES: number
    collectedKES: number
    dueTodayKES: number
    collectedTodayKES: number
    arrearsAmountKES: number
    arrearsLoansCount: number
    highRiskClientsCount: number
    par30Pct: number
    monthlyTargetKES: number
    targetAttainmentPct: number
    collectionRatePct: number
    assignedBorrowers: number
    activeBorrowers: number
    inactiveBorrowers: number
    pendingApprovals: number
    readyToDisburse: number
    overdueCount: number
    averageLoanSizeKES: number
  }
  pipeline: {
    submitted: number
    approved: number
    active: number
    overdue: number
    repaid: number
    rejected: number
  }
  myStanding: {
    rank: number
    totalManagers: number
    compositeScore: number
    trendDelta: number
    par30Pct: number
    avgTurnaroundHours: number
  } | null
  pendingLoans: ManagerLoanQueueItem[]
}

export function ManagerDeskClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [data, setData] = useState<ManagerOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [actingId, setActingId] = useState<string | null>(null)
  const [confirmQueueAction, setConfirmQueueAction] = useState<{
    loan: ManagerLoanQueueItem
    action: "approve" | "disburse" | "reject"
  } | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/overview?scope=desk", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      setData(await res.json())
    } catch {
      toast.error("Unable to load Loan Officer dashboard.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const act = async (id: string, action: "approve" | "disburse" | "reject") => {
    setActingId(id)
    try {
      const res = await fetch(`/api/sv/loans/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({ action }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error || "Action failed.")
        return
      }
      toast.success(
        action === "approve"
          ? "Loan approved and queued for B2C payout."
          : action === "disburse"
            ? "Disbursed via M-Pesa B2C."
            : "Loan declined.",
      )
      load()
    } catch {
      toast.error("Network error.")
    } finally {
      setActingId(null)
    }
  }

  const todayLabel = new Date().toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  })

  return (
    <AppShell user={user} branchName={branchName}>
      {loading || !data ? (
        <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading Loan Officer Desk...</span>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Unified Header Band */}
          <section className="rounded-2xl bg-card border border-border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  {getTimeGreeting()}, {user.name.split(" ")[0]}
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-[#EEF3F1] text-[#0E4D45] text-xs font-semibold whitespace-nowrap">
                  {branchName || "Unassigned Branch"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {getRoleLabel(user.role)} · {todayLabel}
                {data.scopeLabel ? ` · ${data.scopeLabel}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/manager/borrowers"
                className="h-10 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-foreground text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-[#0E4D45]" />
                <span>Search borrowers</span>
              </Link>
              <Link
                href="/manager/borrowers/new"
                className="h-10 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-foreground text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#0E4D45]" />
                <span>Add borrower</span>
              </Link>
              <Link
                href="/manager/apply"
                className="h-10 px-4 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>New application</span>
              </Link>
            </div>
          </section>

          {/* 4-Column Metric Strip */}
          <ManagerDeskMetricStrip
            assignedPortfolioKES={data.kpis.assignedPortfolioKES}
            openLoansCount={data.kpis.openLoansCount}
            activeOnlyLoansCount={data.kpis.activeOnlyLoansCount}
            overdueCount={data.kpis.overdueCount}
            assignedBorrowers={data.kpis.assignedBorrowers}
            activeBorrowers={data.kpis.activeBorrowers}
            inactiveBorrowers={data.kpis.inactiveBorrowers}
            collectionRatePct={data.kpis.collectionRatePct}
            par30Pct={data.kpis.par30Pct}
            dueTodayKES={data.kpis.dueTodayKES}
            arrearsLoansCount={data.kpis.arrearsLoansCount}
          />

          {/* Explicit Confirmation Queue */}
          <ManagerPendingQueue
            loans={data.pendingLoans}
            actingId={actingId}
            onRequestAction={(loan, action) => setConfirmQueueAction({ loan, action })}
          />

          {/* Expandable Secondary Reports */}
          <ManagerDeskReports data={data} />
        </div>
      )}

      <ConfirmActionModal
        open={Boolean(confirmQueueAction)}
        onClose={() => setConfirmQueueAction(null)}
        onConfirm={async () => {
          if (!confirmQueueAction) return
          const { loan, action } = confirmQueueAction
          setConfirmQueueAction(null)
          await act(loan.id, action)
        }}
        title={
          confirmQueueAction?.action === "approve"
            ? "Approve Loan Application"
            : confirmQueueAction?.action === "disburse"
              ? "Disburse via M-Pesa B2C"
              : "Decline Loan Application"
        }
        description={
          confirmQueueAction
            ? confirmQueueAction.action === "approve"
              ? `Approve ${confirmQueueAction.loan.code} (${formatKES(confirmQueueAction.loan.principalKES)}) for ${confirmQueueAction.loan.borrowerName}? This marks the loan Approved and readies M-Pesa B2C disbursement.`
              : confirmQueueAction.action === "disburse"
                ? `Send ${formatKES(confirmQueueAction.loan.principalKES)} via M-Pesa B2C to ${confirmQueueAction.loan.borrowerName} now?`
                : `Decline ${confirmQueueAction.loan.code} for ${confirmQueueAction.loan.borrowerName}?`
            : ""
        }
        confirmText={
          confirmQueueAction?.action === "approve"
            ? "Approve loan"
            : confirmQueueAction?.action === "disburse"
              ? "Confirm B2C payout"
              : "Decline loan"
        }
        variant={confirmQueueAction?.action === "reject" ? "danger" : "success"}
      />
    </AppShell>
  )
}
