"use client"

import React from "react"

interface RingMeterProps {
  value: number
  label: string
  sublabel?: string
  color?: string
  size?: number
}

export function RingMeter({
  value,
  label,
  sublabel,
  color = "#0F7B6C",
  size = 86,
}: RingMeterProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0))
  const stroke = 7
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-muted/80"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
        {sublabel && (
          <span className="text-[9px] font-medium text-muted-foreground leading-tight">
            {sublabel}
          </span>
        )}
        <span className="font-display text-sm font-bold text-foreground tabular-nums leading-tight">
          {label}
        </span>
      </div>
    </div>
  )
}
