"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { ArrowDownLeft, ArrowUpRight, Loader2, RotateCcw, Smartphone } from "lucide-react"
import { toast } from "sonner"
import type { Loan, PublicUser, Transaction } from "@/lib/starvalue/types"
import { formatDateTime, formatKES, formatPhoneDisplay } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"
import { MpesaStkModal } from "./mpesa-stk-modal"

interface CollectibleLoan extends Loan {
  borrowerName: string
  borrowerPhone: string
}

type DirectionKind = "received" | "reversal" | "disbursed"

function getTxDirection(tx: Transaction): DirectionKind {
  if (tx.status === "failed" || /revers/i.test(tx.note || "")) {
    return "reversal"
  }
  if (tx.type === "loan_disbursement" || tx.type === "savings_withdrawal") {
    return "disbursed"
  }
  return "received"
}

export function ManagerCollectionsClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [loans, setLoans] = useState<CollectibleLoan[]>([])
  const [txs, setTxs] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [payLoan, setPayLoan] = useState<CollectibleLoan | null>(null)
  const [receiptTab, setReceiptTab] = useState<"all" | "received" | "outflows">("all")

  const load = useCallback(async () => {
    try {
      const [loanRes, txRes] = await Promise.all([
        fetch("/api/sv/loans", { cache: "no-store" }),
        fetch("/api/sv/transactions", { cache: "no-store" }),
      ])
      const loanJson = await loanRes.json()
      const txJson = await txRes.json()
      const collectible = ((loanJson.loans || []) as CollectibleLoan[])
        .filter((l) => l.status === "active" || l.status === "overdue")
        .sort((a, b) => b.overdueDays - a.overdueDays)
      setLoans(collectible)
      setTxs(txJson.transactions || [])
    } catch {
      toast.error("Unable to load collections.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const summary = useMemo(() => {
    const totalBalanceKES = loans.reduce((sum, l) => sum + l.outstandingKES, 0)
    const overdueCount = loans.filter((l) => l.status === "overdue").length
    const receivedTxs = txs.filter((t) => getTxDirection(t) === "received")
    const outflowTxs = txs.filter((t) => getTxDirection(t) !== "received")
    const receivedKES = receivedTxs.reduce((sum, t) => sum + t.amountKES, 0)
    const outflowKES = outflowTxs.reduce((sum, t) => sum + t.amountKES, 0)
    return {
      totalBalanceKES,
      overdueCount,
      receivedTxs,
      outflowTxs,
      receivedKES,
      outflowKES,
    }
  }, [loans, txs])

  const visibleTxs = useMemo(() => {
    if (receiptTab === "received") return summary.receivedTxs
    if (receiptTab === "outflows") return summary.outflowTxs
    return txs
  }, [receiptTab, summary.receivedTxs, summary.outflowTxs, txs])

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Collections"
      subtitle="Trigger M-Pesa Express STK prompts or record cash and bank repayments."
    >
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading collectible accounts...</span>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-card border border-border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
            <span>
              <strong className="text-foreground">{loans.length}</strong> collectible accounts (
              <strong className="text-rose-700">{summary.overdueCount} overdue</strong>) in{" "}
              {user.role === "admin" ? "All Branches" : branchName}
            </span>
            <span>
              Total balance due:{" "}
              <strong className="text-foreground">{formatKES(summary.totalBalanceKES)}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-foreground">
                  Active &amp; Overdue Accounts ({loans.length})
                </h2>
                <span className="text-[11px] text-muted-foreground">Sorted by overdue days</span>
              </div>

              {loans.length === 0 ? (
                <div className="rounded-2xl bg-card border border-border py-12 text-center text-sm text-muted-foreground">
                  No active balances to collect.
                </div>
              ) : (
                <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
                  {loans.map((loan) => (
                    <div
                      key={loan.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F6F7F5]/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground">
                            {loan.borrowerName}
                          </span>
                          <StatusText status={loan.status} />
                          <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                            {loan.code}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                          {formatPhoneDisplay(loan.borrowerPhone)}
                          {loan.overdueDays > 0
                            ? ` · ${loan.overdueDays}d overdue`
                            : " · On schedule"}
                        </p>
                        <p className="text-xs text-foreground font-medium mt-1 tabular-nums">
                          Installment: {formatKES(loan.monthlyPaymentKES)} · Balance:{" "}
                          <span className="font-bold">{formatKES(loan.outstandingKES)}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPayLoan(loan)}
                        className="h-10 px-4 rounded-xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>Collect M-Pesa</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:col-span-5 rounded-2xl bg-card border border-border overflow-hidden">
              <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-foreground">
                  Recent M-Pesa Receipts
                </h2>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {txs.length} total
                </span>
              </div>

              <div className="flex items-center gap-4 px-4 border-b border-border overflow-x-auto">
                {[
                  { id: "all" as const, label: `All (${txs.length})` },
                  { id: "received" as const, label: `Received (${summary.receivedTxs.length})` },
                  {
                    id: "outflows" as const,
                    label: `Disbursed / Reversals (${summary.outflowTxs.length})`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReceiptTab(tab.id)}
                    className={`py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      receiptTab === tab.id
                        ? "border-[#0E4D45] text-[#0E4D45]"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="px-4 py-2 bg-[#F6F7F5] border-b border-border flex items-center justify-between gap-2 text-[11px] tabular-nums">
                <span className="text-emerald-800 font-semibold">
                  Inflows: +{formatKES(summary.receivedKES)}
                </span>
                <span className="text-slate-700 font-semibold">
                  Outflows / Reversals: -{formatKES(summary.outflowKES)}
                </span>
              </div>

              <div className="divide-y divide-border">
                {visibleTxs.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    No matching transactions.
                  </p>
                ) : (
                  visibleTxs.slice(0, 12).map((tx) => {
                    const dir = getTxDirection(tx)
                    return (
                      <div
                        key={tx.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 text-xs tabular-nums"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-foreground truncate">
                              {tx.borrowerName}
                            </p>
                            {dir === "received" && (
                              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                <ArrowDownLeft className="w-3 h-3" />
                                Received
                              </span>
                            )}
                            {dir === "reversal" && (
                              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                                <RotateCcw className="w-3 h-3" />
                                Reversal
                              </span>
                            )}
                            {dir === "disbursed" && (
                              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                <ArrowUpRight className="w-3 h-3" />
                                Disbursed
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                            {tx.mpesaReceipt || tx.reference} · {formatDateTime(tx.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`font-semibold shrink-0 ${
                            dir === "received"
                              ? "text-emerald-800"
                              : dir === "reversal"
                                ? "text-rose-700"
                                : "text-slate-700"
                          }`}
                        >
                          {dir === "received" ? "+" : "-"}
                          {formatKES(tx.amountKES)}
                        </span>
                      </div>
                    )
                  })
                )}
              </div>
            </section>
          </div>
        </div>
      )}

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
