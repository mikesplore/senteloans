import React from "react"

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon?: React.ReactNode
  progressPct?: number
  accent?: "brand" | "emerald" | "amber" | "rose"
  className?: string
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  progressPct,
  accent = "brand",
  className = "",
}: StatCardProps) {
  const strokeColor =
    accent === "emerald"
      ? "#059669"
      : accent === "amber"
        ? "#D97706"
        : accent === "rose"
          ? "#DC2626"
          : "#0E4D45"
  const clamped = progressPct !== undefined ? Math.max(0, Math.min(100, progressPct)) : undefined
  const radius = 16
  const circ = 2 * Math.PI * radius
  const dashOffset = clamped !== undefined ? circ - (clamped / 100) * circ : 0

  return (
    <div
      className={`rounded-2xl bg-card border border-border p-4 sm:p-5 flex items-start justify-between gap-3 ${className}`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted-foreground leading-tight">{label}</p>
        <p className="mt-2 font-display text-xl sm:text-2xl font-bold text-foreground tracking-tight tabular-nums leading-none">
          {value}
        </p>
        {hint && (
          <p className="mt-2 text-xs text-muted-foreground leading-snug">{hint}</p>
        )}
      </div>

      {clamped !== undefined ? (
        <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
          <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
            <circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              className="stroke-muted"
              strokeWidth="3.5"
            />
            <circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="absolute text-[10px] font-bold text-foreground tabular-nums">
            {Math.round(clamped)}%
          </span>
        </div>
      ) : icon ? (
        <div className="w-9 h-9 rounded-xl bg-muted/80 text-foreground flex items-center justify-center shrink-0">
          {icon}
        </div>
      ) : null}
    </div>
  )
}
