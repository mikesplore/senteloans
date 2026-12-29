"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  ShieldAlert,
  TrendingUp,
  Trophy,
  Users,
  X,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import type { AuditEntry, BranchRanking, ManagerRanking, PublicUser, Transaction } from "@/lib/starvalue/types"
import {
  formatDateTime,
  formatKES,
  formatKESCompact,
  getInitials,
} from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatCard } from "./stat-card"
import { StatusText } from "./status-text"

interface PendingLoanRow {
  id: string
  code: string
  borrowerName: string
  managerName: string
  branchName: string
  productName: string
  principalKES: number
  status: string
  appliedAt: string
}

interface AdminOverviewData {
  kpis: {
    totalPortfolioKES: number
    totalDisbursedKES: number
    totalCollectedKES: number
    collectionRatePct: number
    par30Pct: number
    activeBorrowers: number
    activeManagers: number
    pendingApprovals: number
    overdueCount: number
  }
  monthlyTrend: Array<{ label: string; disbursed: number; collected: number }>
  topManagers: ManagerRanking[]
  branches: BranchRanking[]
  pendingLoans: PendingLoanRow[]
  recentTransactions: Transaction[]
  recentAudits: AuditEntry[]
}

export function AdminOverviewClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [actingId, setActingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/overview", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      setData(await res.json())
    } catch {
      toast.error("Unable to load overview data.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const decideLoan = async (id: string, action: "approve" | "reject" | "disburse") => {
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
          ? "Loan approved."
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

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Executive Overview"
      subtitle="Kenya-wide portfolio health, pending approvals, and top-performing officers."
      action={
        <Link
          href="/admin/rankings"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#0B1F3A] dark:bg-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Trophy className="w-4 h-4 text-amber-300 dark:text-white" />
          <span>Full Rankings</span>
        </Link>
      }
    >
      {loading || !data ? (
        <div className="py-20 flex items-center justify-center text-muted-foreground gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading executive snapshot…</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              label="Outstanding Portfolio"
              value={formatKESCompact(data.kpis.totalPortfolioKES)}
              hint={`${formatKESCompact(data.kpis.totalDisbursedKES)} disbursed`}
              icon={<CreditCard className="w-4 h-4" />}
            />
            <StatCard
              label="Collection Rate"
              value={`${data.kpis.collectionRatePct}%`}
              hint={`${formatKESCompact(data.kpis.totalCollectedKES)} collected`}
              progressPct={data.kpis.collectionRatePct}
              accent="emerald"
            />
            <StatCard
              label="PAR > 30 Days"
              value={`${data.kpis.par30Pct}%`}
              hint={`${data.kpis.overdueCount} overdue loan${data.kpis.overdueCount === 1 ? "" : "s"}`}
              icon={<ShieldAlert className="w-4 h-4 text-amber-600" />}
              accent="amber"
            />
            <StatCard
              label="Active Borrowers"
              value={String(data.kpis.activeBorrowers)}
              hint={`${data.kpis.activeManagers} loan officers · ${data.kpis.pendingApprovals} pending`}
              icon={<Users className="w-4 h-4" />}
            />
          </div>

          {/* Trend Chart + Top Managers */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            <section className="lg:col-span-7 rounded-2xl bg-card border border-border p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Disbursements vs. Collections
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Six-month cumulative movement across all Kenyan branches
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A] dark:bg-sky-400" />
                    Disbursed
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    Collected
                  </span>
                </div>
              </div>

              <div className="h-60 sm:h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyTrend} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="svColGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="svDisGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0B1F3A" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#0B1F3A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => `${Math.round(v / 1000)}K`}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [formatKES(Number(val ?? 0)), ""]}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="disbursed"
                      name="Disbursed"
                      stroke="#0B1F3A"
                      strokeWidth={2}
                      fill="url(#svDisGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="collected"
                      name="Collected"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#svColGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Top 3 Loan Officers */}
            <section className="lg:col-span-5 rounded-2xl bg-card border border-border p-4 sm:p-6 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Top Loan Officers
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Monthly composite score leaders
                  </p>
                </div>
                <Link
                  href="/admin/rankings"
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap"
                >
                  <span>See all</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-3 flex-1">
                {data.topManagers.map((m) => (
                  <Link
                    key={m.managerId}
                    href="/admin/rankings"
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                        m.rank === 1
                          ? "bg-amber-500 text-white"
                          : m.rank === 2
                            ? "bg-slate-400 text-white"
                            : "bg-amber-800/80 text-white"
                      }`}
                    >
                      {m.rank}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${m.avatarTone}`}
                    >
                      {getInitials(m.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">{m.name}</p>
                      <p className="text-xs text-muted-foreground truncate tabular-nums">
                        {m.branchName} · {m.collectionRatePct}% collected
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-sm font-bold text-foreground tabular-nums">
                        {m.compositeScore}
                      </p>
                      <p
                        className={`text-[11px] font-semibold tabular-nums flex items-center justify-end gap-0.5 ${
                          m.trendDelta >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        <TrendingUp className="w-3 h-3" />
                        <span>
                          {m.trendDelta >= 0 ? "+" : ""}
                          {m.trendDelta}
                        </span>
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* Pending Approvals + Audit Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            <section className="lg:col-span-7 rounded-2xl bg-card border border-border p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Action Queue
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Pending approvals and approved loans ready for M-Pesa B2C
                  </p>
                </div>
                <Link
                  href="/admin/loans"
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap"
                >
                  <span>All loans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {data.pendingLoans.length === 0 ? (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  All loan applications are up to date.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {data.pendingLoans.map((loan) => (
                    <div
                      key={loan.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground">
                            {loan.borrowerName}
                          </span>
                          <StatusText status={loan.status} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                          {loan.code} · {loan.productName} · {loan.branchName} · {formatKES(loan.principalKES)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {loan.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              disabled={actingId === loan.id}
                              onClick={() => decideLoan(loan.id, "approve")}
                              className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={actingId === loan.id}
                              onClick={() => decideLoan(loan.id, "reject")}
                              className="h-9 px-3 rounded-lg border border-border hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={actingId === loan.id}
                            onClick={() => decideLoan(loan.id, "disburse")}
                            className="h-9 px-3 rounded-lg bg-[#0B1F3A] dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                          >
                            Disburse M-Pesa
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:col-span-5 rounded-2xl bg-card border border-border p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Recent Activity
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Audit trail across staff &amp; borrowers
                  </p>
                </div>
                <Clock className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="space-y-3">
                {data.recentAudits.slice(0, 5).map((aud) => (
                  <div key={aud.id} className="flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground leading-snug">
                        {aud.action} · <span className="font-normal text-muted-foreground">{aud.target}</span>
                      </p>
                      <p className="text-muted-foreground mt-0.5 line-clamp-1">{aud.detail}</p>
                    </div>
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0 tabular-nums">
                      {formatDateTime(aud.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </AppShell>
  )
}
