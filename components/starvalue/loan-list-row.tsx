"use client"

import React from "react"
import { Check, ChevronRight, Send, Smartphone, X } from "lucide-react"
import { formatKES } from "@/lib/starvalue/format"
import { StatusText } from "./status-text"
import type { EnrichedLoan } from "./loan-detail-sheet"

function getNextStepLabel(status: string) {
  switch (status) {
    case "pending":
      return "Next: Officer review"
    case "approved":
      return "Next: Disburse B2C"
    case "active":
      return "Next: Collect installment"
    case "overdue":
      return "Next: Overdue follow-up"
    case "repaid":
      return "Cleared"
    case "rejected":
      return "Declined"
    default:
      return "In review"
  }
}

export function LoanListRow({
  loan,
  acting,
  onSelect,
  onCollect,
  onAction,
}: {
  loan: EnrichedLoan
  acting: boolean
  onSelect: (loan: EnrichedLoan) => void
  onCollect: (loan: EnrichedLoan) => void
  onAction: (loan: EnrichedLoan, action: "approve" | "reject" | "disburse") => void
}) {
  const repaidPct =
    loan.totalPayableKES > 0
      ? Math.round((loan.amountRepaidKES / loan.totalPayableKES) * 100)
      : 0
  const showProgress =
    loan.status === "active" || loan.status === "overdue" || loan.status === "repaid"

  return (
    <div className="px-4 py-3.5 sm:px-5 grid grid-cols-1 md:grid-cols-12 md:items-center gap-3 hover:bg-[#F6F7F5]/70 transition-colors">
      <button
        type="button"
        onClick={() => onSelect(loan)}
        className="md:col-span-5 text-left min-w-0 cursor-pointer"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-foreground truncate">
            {loan.borrowerName}
          </span>
          <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
            {loan.code}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 tabular-nums truncate">
          {loan.productName} · {loan.branchName} · {loan.tenureMonths} mo @{" "}
          {loan.interestRateAnnual}%
          {loan.overdueDays > 0 ? ` · ${loan.overdueDays}d overdue` : ""}
        </p>
        {showProgress && (
          <div className="mt-2 flex items-center gap-2.5 max-w-xs">
            <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  loan.status === "overdue" ? "bg-rose-500" : "bg-[#0E4D45]"
                }`}
                style={{ width: `${repaidPct}%` }}
              />
            </div>
            <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
              {repaidPct}%
            </span>
          </div>
        )}
      </button>

      <div className="md:col-span-3 flex items-center justify-between md:flex-col md:items-start gap-1">
        <StatusText status={loan.status} />
        <span className="text-[11px] text-muted-foreground">{getNextStepLabel(loan.status)}</span>
      </div>

      <div className="md:col-span-2 flex items-baseline justify-between md:block md:text-right tabular-nums">
        <p className="font-display text-sm font-bold text-foreground">
          {loan.status === "pending" || loan.status === "approved"
            ? formatKES(loan.principalKES)
            : formatKES(loan.outstandingKES)}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {loan.status === "pending" || loan.status === "approved"
            ? "Requested"
            : loan.status === "repaid"
              ? "Cleared"
              : "Balance left"}
        </p>
      </div>

      <div className="md:col-span-2 flex items-center justify-end gap-1.5 shrink-0">
        {loan.status === "pending" && (
          <>
            <button
              type="button"
              disabled={acting}
              onClick={() => onAction(loan, "approve")}
              className="h-9 px-3 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
            <button
              type="button"
              aria-label={`Decline ${loan.code}`}
              disabled={acting}
              onClick={() => onAction(loan, "reject")}
              className="h-9 w-9 rounded-xl border border-border text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        )}
        {loan.status === "approved" && (
          <button
            type="button"
            disabled={acting}
            onClick={() => onAction(loan, "disburse")}
            className="h-9 px-3 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Disburse B2C</span>
          </button>
        )}
        {(loan.status === "active" || loan.status === "overdue") && (
          <button
            type="button"
            onClick={() => onCollect(loan)}
            className="h-9 px-3 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Collect</span>
          </button>
        )}
        {(loan.status === "repaid" || loan.status === "rejected") && (
          <button
            type="button"
            onClick={() => onSelect(loan)}
            className="h-9 px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
