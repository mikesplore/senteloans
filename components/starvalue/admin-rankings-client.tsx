"use client"

import React, { useCallback, useEffect, useState } from "react"
import {
  Building2,
  Loader2,
  Medal,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  X,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"
import type {
  BorrowerRanking,
  BranchRanking,
  ManagerRanking,
  PublicUser,
  RankingPeriod,
} from "@/lib/starvalue/types"
import { formatKES, formatKESCompact, getInitials } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatCard } from "./stat-card"

interface RankingsResponse {
  period: RankingPeriod
  managers: ManagerRanking[]
  borrowers: BorrowerRanking[]
  branches: BranchRanking[]
  summary: {
    topManager: ManagerRanking | null
    avgScore: number
    avgCollectionRate: number
    topBranch: BranchRanking | null
    primeBorrowers: number
    watchBorrowers: number
  }
}

export function AdminRankingsClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [period, setPeriod] = useState<RankingPeriod>("month")
  const [tab, setTab] = useState<"managers" | "borrowers" | "branches">("managers")
  const [data, setData] = useState<RankingsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedManager, setSelectedManager] = useState<ManagerRanking | null>(null)

  const load = useCallback(async (p: RankingPeriod) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/sv/rankings?period=${p}`, { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      setData(await res.json())
    } catch {
      toast.error("Unable to load performance rankings.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(period)
  }, [period, load])

  const rankBadgeClass = (rank: number) =>
    rank === 1
      ? "bg-amber-500 text-white"
      : rank === 2
        ? "bg-slate-400 text-white"
        : rank === 3
          ? "bg-amber-800 text-white"
          : "bg-muted text-muted-foreground"

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Performance Rankings"
      subtitle="Admin leaderboard comparing loan officers, borrower reliability, and Kenyan branches."
      action={
        <div className="inline-flex p-1 rounded-xl bg-muted border border-border">
          {(
            [
              { id: "month", label: "Month" },
              { id: "quarter", label: "Quarter" },
              { id: "ytd", label: "YTD" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                period === item.id
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      }
    >
      {loading && !data ? (
        <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Calculating live rankings…</span>
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              label="#1 Loan Officer"
              value={data.summary.topManager?.name.split(" ")[0] || "N/A"}
              hint={
                data.summary.topManager
                  ? `Score ${data.summary.topManager.compositeScore} · ${data.summary.topManager.branchName}`
                  : undefined
              }
              icon={<Trophy className="w-4 h-4 text-amber-500" />}
            />
            <StatCard
              label="Avg Team Score"
              value={`${data.summary.avgScore}`}
              hint="Weighted out of 100"
              progressPct={data.summary.avgScore}
              accent="emerald"
            />
            <StatCard
              label="Top Branch"
              value={data.summary.topBranch?.code || "N/A"}
              hint={
                data.summary.topBranch
                  ? `${data.summary.topBranch.name} · ${data.summary.topBranch.collectionRatePct}%`
                  : undefined
              }
              icon={<Building2 className="w-4 h-4" />}
            />
            <StatCard
              label="Prime Borrowers"
              value={`${data.summary.primeBorrowers}`}
              hint={`${data.summary.watchBorrowers} flagged for follow-up`}
              icon={<Users className="w-4 h-4 text-emerald-600" />}
            />
          </div>

          {/* Segment Tabs */}
          <div className="flex items-center gap-2 border-b border-border overflow-x-auto">
            {(
              [
                { id: "managers", label: "Loan Officers", icon: Medal },
                { id: "borrowers", label: "Borrowers", icon: Users },
                { id: "branches", label: "Branches", icon: Building2 },
              ] as const
            ).map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 px-4 h-11 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? "border-[#0B1F3A] dark:border-emerald-400 text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>

          {/* MANAGERS LEADERBOARD */}
          {tab === "managers" && (
            <div className="space-y-5">
              {/* Comparison Chart */}
              <section className="rounded-2xl bg-card border border-border p-4 sm:p-6">
                <div className="mb-4">
                  <h2 className="font-display text-base font-bold text-foreground">
                    Composite Score Comparison
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    40% collection rate · 25% low PAR30 · 20% target attainment · 15% turnaround speed
                  </p>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.managers.map((m) => ({
                        name: m.name.split(" ")[0],
                        score: m.compositeScore,
                        rank: m.rank,
                      }))}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val) => [`${Number(val ?? 0)} / 100`, "Score"]}
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="score" radius={[8, 8, 0, 0]} maxBarSize={52}>
                        {data.managers.map((m) => (
                          <Cell
                            key={m.managerId}
                            fill={
                              m.rank === 1
                                ? "#059669"
                                : m.rank === 2
                                  ? "#0B1F3A"
                                  : m.rank === 3
                                    ? "#D97706"
                                    : "#64748B"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Rankings Table / Cards */}
              <section className="rounded-2xl bg-card border border-border overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 border-b border-border text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <div className="col-span-4">Officer &amp; Branch</div>
                  <div className="col-span-2 text-right">Collected</div>
                  <div className="col-span-1 text-right">Rate</div>
                  <div className="col-span-1 text-right">PAR30</div>
                  <div className="col-span-1 text-right">Speed</div>
                  <div className="col-span-1 text-right">Target</div>
                  <div className="col-span-2 text-right">Score</div>
                </div>
                <div className="divide-y divide-border">
                  {data.managers.map((m) => (
                    <button
                      key={m.managerId}
                      type="button"
                      onClick={() => setSelectedManager(m)}
                      className="w-full text-left px-4 sm:px-5 py-4 hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      {/* Mobile Card Layout */}
                      <div className="md:hidden flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${rankBadgeClass(m.rank)}`}
                        >
                          {m.rank}
                        </span>
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${m.avatarTone}`}
                        >
                          {getInitials(m.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground truncate">{m.name}</p>
                          <p className="text-xs text-muted-foreground truncate tabular-nums">
                            {m.branchName} · {m.collectionRatePct}% · PAR {m.par30Pct}%
                          </p>
                          <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-600"
                              style={{ width: `${Math.min(100, m.compositeScore)}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-display text-base font-bold text-foreground tabular-nums">
                            {m.compositeScore}
                          </p>
                          <p className="text-[11px] text-muted-foreground tabular-nums">
                            {formatKESCompact(m.collectedKES)}
                          </p>
                        </div>
                      </div>

                      {/* Desktop Row Layout */}
                      <div className="hidden md:grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-4 flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${rankBadgeClass(m.rank)}`}
                          >
                            {m.rank}
                          </span>
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${m.avatarTone}`}
                          >
                            {getInitials(m.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">{m.name}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {m.branchName} · {m.activeBorrowers} borrowers
                            </p>
                          </div>
                        </div>
                        <div className="col-span-2 text-right text-sm font-semibold text-foreground tabular-nums">
                          {formatKESCompact(m.collectedKES)}
                        </div>
                        <div className="col-span-1 text-right text-sm font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {m.collectionRatePct}%
                        </div>
                        <div
                          className={`col-span-1 text-right text-sm font-medium tabular-nums ${
                            m.par30Pct > 20
                              ? "text-rose-600 dark:text-rose-400"
                              : m.par30Pct > 5
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-foreground"
                          }`}
                        >
                          {m.par30Pct}%
                        </div>
                        <div className="col-span-1 text-right text-xs text-muted-foreground tabular-nums">
                          {m.avgTurnaroundHours}h
                        </div>
                        <div className="col-span-1 text-right text-xs font-medium text-foreground tabular-nums">
                          {m.targetAttainmentPct}%
                        </div>
                        <div className="col-span-2 text-right">
                          <span className="font-display text-base font-bold text-foreground tabular-nums">
                            {m.compositeScore}
                          </span>
                          <span
                            className={`ml-2 inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${
                              m.trendDelta >= 0
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {m.trendDelta >= 0 ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <TrendingDown className="w-3 h-3" />
                            )}
                            {m.trendDelta >= 0 ? "+" : ""}
                            {m.trendDelta}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* BORROWERS LEADERBOARD */}
          {tab === "borrowers" && (
            <section className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="divide-y divide-border">
                {data.borrowers.map((b) => (
                  <div
                    key={b.borrowerId}
                    className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${rankBadgeClass(b.rank)}`}
                      >
                        {b.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-foreground truncate">{b.name}</p>
                          <span
                            className={`text-[11px] font-semibold ${
                              b.tier === "Prime"
                                ? "text-emerald-700 dark:text-emerald-400"
                                : b.tier === "Strong"
                                  ? "text-sky-700 dark:text-sky-400"
                                  : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {b.tier}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate tabular-nums mt-0.5">
                          {b.county} · {b.managerName} · {b.completedLoans} repaid
                          {b.overdueDays > 0 ? ` · ${b.overdueDays}d overdue` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-base font-bold text-foreground tabular-nums">
                        {b.reliabilityScore}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {formatKESCompact(b.totalRepaidKES)} paid
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* BRANCHES LEADERBOARD */}
          {tab === "branches" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.branches.map((br) => (
                <div
                  key={br.branchId}
                  className="rounded-2xl bg-card border border-border p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${rankBadgeClass(br.rank)}`}
                      >
                        #{br.rank}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-foreground truncate">
                          {br.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {br.county} County · {br.code} · {br.borrowerCount} borrowers
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      {br.collectionRatePct}%
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                      <span className="text-muted-foreground">Target attainment</span>
                      <span className="font-semibold text-foreground">{br.targetAttainmentPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${Math.min(100, br.targetAttainmentPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border text-xs tabular-nums">
                    <div>
                      <p className="text-muted-foreground">Collected</p>
                      <p className="font-semibold text-foreground mt-0.5">{formatKESCompact(br.collectedKES)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Outstanding</p>
                      <p className="font-semibold text-foreground mt-0.5">{formatKESCompact(br.outstandingKES)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">PAR30</p>
                      <p
                        className={`font-semibold mt-0.5 ${
                          br.par30Pct > 20 ? "text-rose-600 dark:text-rose-400" : "text-foreground"
                        }`}
                      >
                        {br.par30Pct}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Manager Drill-Down Sheet */}
      {selectedManager && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-black/55 backdrop-blur-xs"
          onClick={() => setSelectedManager(null)}
        >
          <div
            className="w-full sm:w-[440px] max-h-[90vh] sm:h-full bg-card border-t sm:border-t-0 sm:border-l border-border rounded-t-3xl sm:rounded-none p-6 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold ${selectedManager.avatarTone}`}
                >
                  {getInitials(selectedManager.name)}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {selectedManager.name}
                  </h3>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    Rank #{selectedManager.rank} · {selectedManager.branchName} · {selectedManager.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedManager(null)}
                aria-label="Close officer detail"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6 tabular-nums">
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-xs text-muted-foreground">Composite Score</p>
                <p className="font-display text-2xl font-bold text-foreground mt-1">
                  {selectedManager.compositeScore}
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-xs text-muted-foreground">Collection Rate</p>
                <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {selectedManager.collectionRatePct}%
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-xs text-muted-foreground">PAR &gt; 30 Days</p>
                <p className="font-display text-xl font-bold text-foreground mt-1">
                  {selectedManager.par30Pct}%
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-xs text-muted-foreground">Avg Turnaround</p>
                <p className="font-display text-xl font-bold text-foreground mt-1">
                  {selectedManager.avgTurnaroundHours} hrs
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">
                Six-Month Collection Trend
              </h4>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedManager.monthlyCollections} margin={{ top: 4, right: 6, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => `${Math.round(v / 1000)}K`}
                      tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(v) => [formatKES(Number(v ?? 0)), "Collected"]}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="#059669"
                      fillOpacity={0.18}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 text-xs border-t border-border pt-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Disbursed ({period.toUpperCase()})</span>
                <span className="font-semibold text-foreground">{formatKES(selectedManager.disbursedKES)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Collected ({period.toUpperCase()})</span>
                <span className="font-semibold text-foreground">{formatKES(selectedManager.collectedKES)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active Portfolio</span>
                <span className="font-semibold text-foreground">{formatKES(selectedManager.outstandingKES)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target Attainment</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {selectedManager.targetAttainmentPct}% of {formatKESCompact(selectedManager.monthlyTargetKES)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
