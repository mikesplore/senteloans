"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Award,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Smartphone,
  TrendingUp,
  Users,
} from "lucide-react"
import { formatKES, formatKESCompact } from "@/lib/starvalue/format"
import { RingMeter } from "./ring-meter"

export interface DeskOverviewReportsProps {
  data: {
    kpis: {
      assignedPortfolioKES: number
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
  }
}

export function ManagerDeskReports({ data }: DeskOverviewReportsProps) {
  const [expanded, setExpanded] = useState(false)
  const [tab, setTab] = useState<"performance" | "pipeline" | "reports">("performance")
  const k = data.kpis

  const quickLinks = [
    { label: "Loan Book", href: "/manager/loans", icon: FileText },
    { label: "Collections", href: "/manager/collections", icon: Smartphone },
    { label: "Loans in arrears", href: "/manager/loans", icon: AlertTriangle },
    { label: "Borrowers", href: "/manager/borrowers", icon: Users },
    { label: "Due today", href: "/manager/collections", icon: Clock },
    { label: "PAR 30 review", href: "/manager/loans", icon: BarChart3 },
  ]

  return (
    <section className="rounded-2xl bg-card border border-border overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-muted/40 transition-colors cursor-pointer"
      >
        <div>
          <h2 className="font-display text-sm sm:text-base font-bold text-foreground">
            Secondary Reports &amp; Snapshot
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monthly targets, pipeline breakdown, and quick shortcuts.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E4D45] shrink-0 whitespace-nowrap">
          <span>{expanded ? "Hide" : "Expand"}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-border px-4 sm:px-5 pb-5 space-y-4">
          {/* Underline Segmented Control */}
          <div className="flex items-center gap-6 border-b border-border overflow-x-auto">
            {[
              { id: "performance", label: "Snapshot" },
              { id: "pipeline", label: "Pipeline" },
              { id: "reports", label: "Quick Access" },
            ].map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? "border-[#0E4D45] text-[#0E4D45]"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {tab === "performance" && (
            <div className="space-y-4">
              {data.myStanding && (
                <div className="rounded-xl bg-[#EEF3F1] border border-[#0E4D45]/15 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-[#0E4D45] border border-[#0E4D45]/15 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground">Officer Ranking</p>
                      <p className="font-display text-base font-bold text-foreground tabular-nums">
                        #{data.myStanding.rank} of {data.myStanding.totalManagers} officers
                      </p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-[11px] font-medium text-muted-foreground">Score</p>
                    <p className="font-display text-base font-bold text-[#0E4D45]">
                      {data.myStanding.compositeScore}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 py-1">
                <RingMeter
                  value={k.targetAttainmentPct}
                  label={`${Math.round(k.targetAttainmentPct)}%`}
                  sublabel="Target"
                  color="#0E4D45"
                  size={78}
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 text-xs tabular-nums">
                  <div>
                    <p className="text-muted-foreground">Disbursed</p>
                    <p className="font-bold text-foreground mt-0.5">{formatKESCompact(k.totalDisbursedKES)}</p>
                    <p className="text-[11px] text-muted-foreground">{k.disbursedLoansCount} loans</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Collected</p>
                    <p className="font-bold text-[#0E4D45] mt-0.5">{formatKESCompact(k.collectedKES)}</p>
                    <p className="text-[11px] text-muted-foreground">Target {formatKESCompact(k.monthlyTargetKES)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Average loan</p>
                    <p className="font-bold text-foreground mt-0.5">{formatKES(k.averageLoanSizeKES)}</p>
                    <p className="text-[11px] text-muted-foreground">Open book</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Portfolio quality</p>
                    <p className="font-bold text-[#0E4D45] mt-0.5 inline-flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{Math.max(0, 100 - k.par30Pct).toFixed(1)}%</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">On-time share</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "pipeline" && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 text-center tabular-nums">
              {[
                { label: "Submitted", val: data.pipeline.submitted, tone: "text-amber-700" },
                { label: "Approved", val: data.pipeline.approved, tone: "text-[#0E4D45]" },
                { label: "Active", val: data.pipeline.active, tone: "text-emerald-700" },
                { label: "Overdue", val: data.pipeline.overdue, tone: "text-rose-700" },
                { label: "Repaid", val: data.pipeline.repaid, tone: "text-slate-700" },
                { label: "Declined", val: data.pipeline.rejected, tone: "text-muted-foreground" },
              ].map((col) => (
                <div key={col.label} className="rounded-xl border border-border bg-background p-3">
                  <p className={`font-display text-xl font-bold ${col.tone}`}>{col.val}</p>
                  <p className="text-[11px] font-medium text-muted-foreground mt-0.5">{col.label}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "reports" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {quickLinks.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="h-10 px-3 rounded-xl border border-border bg-background hover:bg-muted/60 text-xs font-semibold text-foreground flex items-center gap-2 transition-colors"
                  >
                    <Icon className="w-4 h-4 text-[#0E4D45] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
