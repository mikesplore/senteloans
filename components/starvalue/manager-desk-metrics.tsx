"use client"

import React from "react"
import Link from "next/link"
import { Check, Send, X } from "lucide-react"
import { formatKES, formatKESCompact } from "@/lib/starvalue/format"
import { StatusText } from "./status-text"

export interface ManagerLoanQueueItem {
  id: string
  code: string
  borrowerName: string
  borrowerPhone: string
  productName: string
  principalKES: number
  outstandingKES: number
  monthlyPaymentKES: number
  overdueDays: number
  status: string
}

export function ManagerDeskMetricStrip({
  assignedPortfolioKES,
  openLoansCount,
  activeOnlyLoansCount,
  overdueCount,
  assignedBorrowers,
  activeBorrowers,
  inactiveBorrowers,
  collectionRatePct,
  par30Pct,
  dueTodayKES,
  arrearsLoansCount,
}: {
  assignedPortfolioKES: number
  openLoansCount: number
  activeOnlyLoansCount: number
  overdueCount: number
  assignedBorrowers: number
  activeBorrowers: number
  inactiveBorrowers: number
  collectionRatePct: number
  par30Pct: number
  dueTodayKES: number
  arrearsLoansCount: number
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="rounded-2xl bg-card border border-border p-4 sm:p-5">
        <p className="text-xs font-medium text-muted-foreground">Outstanding Balance</p>
        <p className="font-display text-xl sm:text-2xl font-bold text-foreground mt-1.5 tabular-nums truncate">
          {formatKESCompact(assignedPortfolioKES)}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
          {formatKES(assignedPortfolioKES)} across {openLoansCount} open
        </p>
      </div>

      <Link
        href="/manager/loans"
        className="rounded-2xl bg-card border border-border p-4 sm:p-5 hover:border-[#0E4D45]/40 transition-colors"
      >
        <p className="text-xs font-medium text-muted-foreground">Active Loans</p>
        <p className="font-display text-xl sm:text-2xl font-bold text-foreground mt-1.5 tabular-nums">
          {openLoansCount}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
          {activeOnlyLoansCount} active · {overdueCount} overdue
        </p>
      </Link>

      <Link
        href="/manager/borrowers"
        className="rounded-2xl bg-card border border-border p-4 sm:p-5 hover:border-[#0E4D45]/40 transition-colors"
      >
        <p className="text-xs font-medium text-muted-foreground">Borrowers</p>
        <p className="font-display text-xl sm:text-2xl font-bold text-foreground mt-1.5 tabular-nums">
          {assignedBorrowers}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
          {activeBorrowers} active · {inactiveBorrowers} inactive
        </p>
      </Link>

      <Link
        href="/manager/collections"
        className="rounded-2xl bg-card border border-border p-4 sm:p-5 hover:border-[#0E4D45]/40 transition-colors"
      >
        <p className="text-xs font-medium text-muted-foreground">Collections / PAR 30</p>
        <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
          <span className="font-display text-xl sm:text-2xl font-bold text-[#0E4D45]">
            {Math.round(collectionRatePct)}%
          </span>
          <span className="text-xs font-semibold text-rose-700">
            PAR {par30Pct}%
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
          Due today {formatKES(dueTodayKES)} · {arrearsLoansCount} in arrears
        </p>
      </Link>
    </div>
  )
}

export function ManagerPendingQueue({
  loans,
  actingId,
  onRequestAction,
}: {
  loans: ManagerLoanQueueItem[]
  actingId: string | null
  onRequestAction: (loan: ManagerLoanQueueItem, action: "approve" | "disburse" | "reject") => void
}) {
  if (loans.length === 0) return null
  return (
    <section className="rounded-2xl bg-card border border-border overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-border flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm sm:text-base font-bold text-foreground">
            Pending Queue ({loans.length})
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Applications awaiting officer approval or M-Pesa B2C disbursement.
          </p>
        </div>
        <Link
          href="/manager/loans"
          className="text-xs font-semibold text-[#0E4D45] hover:underline whitespace-nowrap shrink-0"
        >
          Open Loan Book
        </Link>
      </div>

      <div className="divide-y divide-border">
        {loans.map((loan) => {
          const isPending = loan.status === "pending"
          return (
            <div
              key={loan.id}
              className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-foreground">{loan.borrowerName}</span>
                  <StatusText status={loan.status} />
                  <span className="text-[11px] text-muted-foreground">
                    {isPending ? "Next: Officer review" : "Next: Ready for B2C payout"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                  {loan.code} · {loan.productName} · {formatKES(loan.principalKES)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isPending ? (
                  <>
                    <button
                      type="button"
                      disabled={actingId === loan.id}
                      onClick={() => onRequestAction(loan, "approve")}
                      className="h-9 px-3.5 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={actingId === loan.id}
                      aria-label={`Decline ${loan.code}`}
                      onClick={() => onRequestAction(loan, "reject")}
                      className="h-9 w-9 rounded-xl border border-border text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={actingId === loan.id}
                    onClick={() => onRequestAction(loan, "disburse")}
                    className="h-9 px-3.5 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Disburse B2C</span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
