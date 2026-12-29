import React from "react"
import { getStatusLabel } from "@/lib/starvalue/format"

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  approved: "bg-[#EEF3F1] text-[#0E4D45] border-[#0E4D45]/25",
  repaid: "bg-slate-100 text-slate-700 border-slate-200",
  completed: "bg-slate-100 text-slate-700 border-slate-200",
  paid: "bg-slate-100 text-slate-700 border-slate-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  due: "bg-amber-50 text-amber-800 border-amber-200",
  overdue: "bg-rose-50 text-rose-800 border-rose-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
  failed: "bg-rose-50 text-rose-800 border-rose-200",
  reversed: "bg-rose-50 text-rose-800 border-rose-200",
  reversal: "bg-rose-50 text-rose-800 border-rose-200",
  suspended: "bg-rose-50 text-rose-800 border-rose-200",
  unverified: "bg-slate-100 text-slate-600 border-slate-200",
  upcoming: "bg-slate-100 text-slate-600 border-slate-200",
}

export function StatusText({
  status,
  label,
  className = "",
}: {
  status: string
  label?: string
  className?: string
}) {
  const tone = STATUS_STYLES[status] || STATUS_STYLES.unverified
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${tone} ${className}`}
    >
      {label || getStatusLabel(status)}
    </span>
  )
}
