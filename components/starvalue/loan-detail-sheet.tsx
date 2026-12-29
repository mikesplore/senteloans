"use client"

import React from "react"
import { Check, Send, Smartphone, X } from "lucide-react"
import type { Loan } from "@/lib/starvalue/types"
import { formatDateShort, formatKES, formatPhoneDisplay } from "@/lib/starvalue/format"
import { BottomSheet } from "./bottom-sheet"
import { StatusText } from "./status-text"

export interface EnrichedLoan extends Loan {
  borrowerName: string
  borrowerPhone: string
  borrowerCounty: string
  borrowerKyc: string
  managerName: string
  branchName: string
}

export function LoanDetailSheet({
  loan,
  onClose,
  onCollect,
  onAction,
}: {
  loan: EnrichedLoan | null
  onClose: () => void
  onCollect: (loan: EnrichedLoan) => void
  onAction: (loan: EnrichedLoan, action: "approve" | "reject" | "disburse") => void
}) {
  return (
    <BottomSheet
      open={Boolean(loan)}
      onClose={onClose}
      title={loan?.code || "Loan Details"}
      subtitle={
        loan ? `${loan.borrowerName} · ${formatPhoneDisplay(loan.borrowerPhone)}` : undefined
      }
    >
      {loan && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl bg-[#F6F7F5] border border-border p-3.5">
              <p className="text-[11px] text-muted-foreground">Principal</p>
              <p className="font-display text-base font-bold text-foreground mt-1">
                {formatKES(loan.principalKES)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F6F7F5] border border-border p-3.5">
              <p className="text-[11px] text-muted-foreground">Outstanding</p>
              <p className="font-display text-base font-bold text-foreground mt-1">
                {formatKES(loan.outstandingKES)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F6F7F5] border border-border p-3.5">
              <p className="text-[11px] text-muted-foreground">Installment</p>
              <p className="font-display text-base font-bold text-foreground mt-1">
                {formatKES(loan.monthlyPaymentKES)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F6F7F5] border border-border p-3.5">
              <p className="text-[11px] text-muted-foreground">Loan Officer</p>
              <p className="text-sm font-semibold text-foreground mt-1 truncate">
                {loan.managerName}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Purpose:</strong> {loan.purpose}
            </p>
            <StatusText status={loan.status} />
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-foreground mb-2.5">
              Repayment Schedule
            </h4>
            <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
              {loan.schedule.map((inst) => (
                <div
                  key={inst.number}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs tabular-nums bg-card"
                >
                  <div>
                    <span className="font-semibold text-foreground">#{inst.number}</span>
                    <span className="text-muted-foreground ml-2">
                      {formatDateShort(inst.dueDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-foreground">
                      {formatKES(inst.totalKES)}
                    </span>
                    <StatusText status={inst.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {loan.status === "pending" && (
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onAction(loan, "approve")}
                className="flex-1 h-11 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Approve Loan</span>
              </button>
              <button
                type="button"
                onClick={() => onAction(loan, "reject")}
                className="h-11 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <X className="w-4 h-4" />
                <span>Decline</span>
              </button>
            </div>
          )}

          {loan.status === "approved" && (
            <button
              type="button"
              onClick={() => onAction(loan, "disburse")}
              className="w-full h-11 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-sm font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Disburse Funds via M-Pesa B2C</span>
            </button>
          )}

          {(loan.status === "active" || loan.status === "overdue") && (
            <button
              type="button"
              onClick={() => onCollect(loan)}
              className="w-full h-11 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-sm font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4" />
              <span>Collect Payment via M-Pesa</span>
            </button>
          )}
        </div>
      )}
    </BottomSheet>
  )
}
