"use client"

import React from "react"

export interface SegmentOption<T extends string> {
  id: T
  label: string
}

/**
 * Pill-style segmented control. Options are rendered as a radiogroup so
 * screen readers announce the selected segment.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (next: T) => void
  label: string
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex max-w-full items-center gap-1 rounded-xl bg-muted p-1 overflow-x-auto ${className}`}
    >
      {options.map((option) => {
        const active = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.id)}
            className={`h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? "bg-card text-brand shadow-sm border border-border"
                : "text-muted-foreground hover:text-foreground border border-transparent"
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
