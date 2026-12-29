"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ChevronDown, ChevronUp, FilePlus2, Loader2, Smartphone } from "lucide-react"
import { toast } from "sonner"
import type { Loan, PublicUser } from "@/lib/starvalue/types"
import { formatDateShort, formatKES } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"
import { MpesaStkModal } from "./mpesa-stk-modal"

export function BorrowerLoansClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [payLoan, setPayLoan] = useState<Loan | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/loans", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      const list = (json.loans || []) as Loan[]
      setLoans(list)
      const firstActive = list.find((l) => l.status === "active" || l.status === "overdue")
      if (firstActive && !expandedId) {
        setExpandedId(firstActive.id)
      }
    } catch {
      toast.error("Unable to load your loans.")
    } finally {
      setLoading(false)
    }
  }, [expandedId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="My Loans"
      subtitle="Track approval status, repayment schedules, and clear balances with M-Pesa."
      action={
        <Link
          href="/borrower/apply"
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#0B1F3A] dark:bg-emerald-600 text-white text-sm font-semibold whitespace-nowrap"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>New Loan</span>
        </Link>
      }
    >
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading your loans…</span>
        </div>
      ) : loans.length === 0 ? (
        <div className="rounded-2xl bg-card border border-border py-14 px-6 text-center space-y-3">
          <p className="text-sm text-muted-foreground">You haven&apos;t applied for any loans yet.</p>
          <Link
            href="/borrower/apply"
            className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
          >
            Apply Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => {
            const expanded = expandedId === loan.id
            const pct =
              loan.totalPayableKES > 0
                ? Math.min(100, Math.round((loan.amountRepaidKES / loan.totalPayableKES) * 100))
                : 0
            return (
              <div key={loan.id} className="rounded-2xl bg-card border border-border overflow-hidden">
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-display text-base font-bold text-foreground">
                          {loan.productName}
                        </h3>
                        <StatusText status={loan.status} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                        {loan.code} · {loan.tenureMonths} mo @ {loan.interestRateAnnual}% p.a.
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-display text-lg font-bold text-foreground">
                        {formatKES(loan.status === "pending" || loan.status === "approved" ? loan.principalKES : loan.outstandingKES)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {loan.status === "repaid"
                          ? "Fully repaid"
                          : loan.status === "pending" || loan.status === "approved"
                            ? "Requested"
                            : "Outstanding"}
                      </p>
                    </div>
                  </div>

                  {(loan.status === "active" || loan.status === "overdue" || loan.status === "repaid") && (
                    <div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full ${loan.status === "overdue" ? "bg-rose-500" : "bg-emerald-600"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-muted-foreground mt-1.5 tabular-nums">
                        <span>{formatKES(loan.amountRepaidKES)} paid ({pct}%)</span>
                        <span>Total {formatKES(loan.totalPayableKES)}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {(loan.status === "active" || loan.status === "overdue") && (
                      <button
                        type="button"
                        onClick={() => setPayLoan(loan)}
                        className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>Pay with M-Pesa</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : loan.id)}
                      className="h-10 px-3.5 rounded-xl border border-border hover:bg-muted text-xs font-semibold text-foreground inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{expanded ? "Hide Schedule" : "View Schedule"}</span>
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-border divide-y divide-border bg-muted/20">
                    {loan.schedule.map((inst) => (
                      <div
                        key={inst.number}
                        className="px-4 sm:px-5 py-2.5 flex items-center justify-between text-xs tabular-nums"
                      >
                        <div>
                          <span className="font-semibold text-foreground">#{inst.number}</span>
                          <span className="text-muted-foreground ml-2">{formatDateShort(inst.dueDate)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-foreground">{formatKES(inst.totalKES)}</span>
                          <StatusText status={inst.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {payLoan && (
        <MpesaStkModal
          open={Boolean(payLoan)}
          onClose={() => setPayLoan(null)}
          onSuccess={() => load()}
          loanId={payLoan.id}
          loanCode={payLoan.code}
          defaultAmountKES={Math.min(payLoan.monthlyPaymentKES, payLoan.outstandingKES)}
          maxAmountKES={payLoan.outstandingKES}
          defaultPhone={user.phone}
        />
      )}
    </AppShell>
  )
}
