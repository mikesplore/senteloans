"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  ChevronRight,
  FilePlus2,
  Loader2,
  Phone,
  PiggyBank,
  ReceiptText,
  Smartphone,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import type {
  Branch,
  Loan,
  PublicUser,
  RepaymentInstallment,
  Transaction,
} from "@/lib/starvalue/types"
import {
  formatDateShort,
  formatDateTime,
  formatKES,
  formatKESCompact,
  formatPhoneDisplay,
} from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { MpesaStkModal } from "./mpesa-stk-modal"
import { StatusText } from "./status-text"

interface BorrowerOverviewData {
  kpis: {
    totalOutstandingKES: number
    totalRepaidKES: number
    savingsBalanceKES: number
    sharesBalanceKES: number
    activeLoansCount: number
    pendingLoansCount: number
    completedLoansCount: number
    kycStatus: string
  }
  primaryLoan: Loan | null
  nextInstallment: RepaymentInstallment | null
  assignedManager: { id: string; name: string; phone: string; email: string } | null
  branch: Branch | null
  recentTransactions: Transaction[]
}

export function BorrowerHomeClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [data, setData] = useState<BorrowerOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [payOpen, setPayOpen] = useState(false)
  const [savingsOpen, setSavingsOpen] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/overview", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      setData(await res.json())
    } catch {
      toast.error("Unable to load your account.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const loan = data?.primaryLoan || null
  const repaidPct =
    loan && loan.totalPayableKES > 0
      ? Math.min(100, Math.round((loan.amountRepaidKES / loan.totalPayableKES) * 100))
      : 0
  const ringR = 28
  const ringC = 2 * Math.PI * ringR
  const ringOffset = ringC - (repaidPct / 100) * ringC

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title={`Jambo, ${user.name.split(" ")[0]}`}
      subtitle={`${branchName} Branch · Your Star Value credit & M-Pesa wallet.`}
    >
      {loading || !data ? (
        <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading your balance…</span>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Primary Hero Balance Card */}
          <section className="rounded-3xl bg-[#0B1F3A] text-white p-5 sm:p-7 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-300">
                  {loan ? `Active Loan · ${loan.code}` : "Total Outstanding Balance"}
                </p>
                <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums leading-none">
                  {formatKES(data.kpis.totalOutstandingKES)}
                </p>
                {loan && data.nextInstallment ? (
                  <p className="mt-2.5 text-xs text-slate-300 tabular-nums">
                    Next payment: <span className="text-white font-semibold">{formatKES(data.nextInstallment.totalKES)}</span> due{" "}
                    <span className="text-white font-semibold">{formatDateShort(data.nextInstallment.dueDate)}</span>
                  </p>
                ) : (
                  <p className="mt-2.5 text-xs text-slate-300">
                    You have no active overdue balance right now.
                  </p>
                )}
              </div>

              {loan && (
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68" aria-hidden="true">
                    <circle cx="34" cy="34" r={ringR} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="5" />
                    <circle
                      cx="34"
                      cy="34"
                      r={ringR}
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={ringC}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="absolute text-xs font-bold text-white tabular-nums">{repaidPct}%</span>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              {loan ? (
                <button
                  type="button"
                  onClick={() => setPayOpen(true)}
                  className="flex-1 h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042117] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>
                    Pay with M-Pesa · {formatKES(Math.min(loan.monthlyPaymentKES, loan.outstandingKES))}
                  </span>
                </button>
              ) : (
                <Link
                  href="/borrower/apply"
                  className="flex-1 h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042117] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>Apply for a Loan</span>
                </Link>
              )}
              <Link
                href="/borrower/loans"
                className="h-12 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>View Schedule</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* Quick Thumb Actions */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            <Link
              href="/borrower/apply"
              className="rounded-2xl bg-card border border-border p-3.5 flex flex-col items-center justify-center gap-2 hover:bg-muted/60 transition-colors min-h-[82px]"
            >
              <span className="w-9 h-9 rounded-xl bg-[#0B1F3A]/10 dark:bg-emerald-500/15 text-[#0B1F3A] dark:text-emerald-400 flex items-center justify-center">
                <FilePlus2 className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">Apply</span>
            </Link>
            <button
              type="button"
              onClick={() => (loan ? setPayOpen(true) : toast.info("No active loan balance to repay."))}
              className="rounded-2xl bg-card border border-border p-3.5 flex flex-col items-center justify-center gap-2 hover:bg-muted/60 transition-colors min-h-[82px] cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">Repay</span>
            </button>
            <button
              type="button"
              onClick={() => setSavingsOpen(true)}
              className="rounded-2xl bg-card border border-border p-3.5 flex flex-col items-center justify-center gap-2 hover:bg-muted/60 transition-colors min-h-[82px] cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                <PiggyBank className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">Save</span>
            </button>
            <Link
              href="/borrower/transactions"
              className="rounded-2xl bg-card border border-border p-3.5 flex flex-col items-center justify-center gap-2 hover:bg-muted/60 transition-colors min-h-[82px]"
            >
              <span className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-400 flex items-center justify-center">
                <ReceiptText className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">Receipts</span>
            </Link>
          </div>

          {/* Savings & Shares Strip */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-card border border-border p-4 sm:p-5">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <PiggyBank className="w-3.5 h-3.5 text-emerald-600" />
                <span>Savings Balance</span>
              </p>
              <p className="mt-2 font-display text-xl sm:text-2xl font-bold text-foreground tabular-nums">
                {formatKESCompact(data.kpis.savingsBalanceKES)}
              </p>
              <button
                type="button"
                onClick={() => setSavingsOpen(true)}
                className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Top up via M-Pesa</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <div className="rounded-2xl bg-card border border-border p-4 sm:p-5">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-amber-600" />
                <span>Member Shares</span>
              </p>
              <p className="mt-2 font-display text-xl sm:text-2xl font-bold text-foreground tabular-nums">
                {formatKESCompact(data.kpis.sharesBalanceKES)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                {data.kpis.completedLoansCount} loan{data.kpis.completedLoansCount === 1 ? "" : "s"} repaid
              </p>
            </div>
          </div>

          {/* Recent Transactions & Assigned Officer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <section className="lg:col-span-8 rounded-2xl bg-card border border-border overflow-hidden">
              <div className="px-4 sm:px-5 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-foreground">
                  Recent M-Pesa Activity
                </h2>
                <Link
                  href="/borrower/transactions"
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  View all
                </Link>
              </div>
              {data.recentTransactions.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No M-Pesa transactions yet.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {data.recentTransactions.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-sm tabular-nums"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{tx.note}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {tx.mpesaReceipt || tx.reference} · {formatDateTime(tx.createdAt)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`font-display font-bold ${
                            tx.type === "loan_disbursement"
                              ? "text-foreground"
                              : "text-emerald-700 dark:text-emerald-400"
                          }`}
                        >
                          {tx.type === "loan_disbursement" ? "+" : ""}
                          {formatKES(tx.amountKES)}
                        </p>
                        <StatusText status={tx.status} className="justify-end" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:col-span-4 rounded-2xl bg-card border border-border p-5 space-y-4 h-fit">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Your Loan Officer</p>
                <p className="font-display text-base font-bold text-foreground mt-1">
                  {data.assignedManager?.name || "Star Value Desk"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {data.branch?.name || branchName} · {data.branch?.county || "Kenya"}
                </p>
              </div>
              {data.assignedManager && (
                <a
                  href={`tel:${data.assignedManager.phone}`}
                  className="h-10 w-full rounded-xl border border-border hover:bg-muted text-sm font-semibold text-foreground flex items-center justify-center gap-2 transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <span>{formatPhoneDisplay(data.assignedManager.phone)}</span>
                </a>
              )}
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                <span className="text-muted-foreground">KYC Verification</span>
                <StatusText status={data.kpis.kycStatus} />
              </div>
            </section>
          </div>
        </div>
      )}

      {loan && (
        <MpesaStkModal
          open={payOpen}
          onClose={() => setPayOpen(false)}
          onSuccess={() => load()}
          loanId={loan.id}
          loanCode={loan.code}
          defaultAmountKES={Math.min(loan.monthlyPaymentKES, loan.outstandingKES)}
          maxAmountKES={loan.outstandingKES}
          defaultPhone={user.phone}
        />
      )}

      <MpesaStkModal
        open={savingsOpen}
        onClose={() => setSavingsOpen(false)}
        onSuccess={() => load()}
        mode="savings"
        defaultAmountKES={2500}
        defaultPhone={user.phone}
      />
    </AppShell>
  )
}
