import React from "react"

interface BrandMarkProps {
  compact?: boolean
  inverted?: boolean
  className?: string
}

export function BrandMark({
  compact = false,
  inverted = false,
  className = "",
}: BrandMarkProps) {
  return (
    <div className={`flex items-center gap-2.5 min-w-0 ${className}`}>
      <div className="w-9 h-9 rounded-xl bg-[#0E4D45] ring-1 ring-black/5 flex items-center justify-center shrink-0 overflow-hidden">
        <img
          src="/pwa-192x192.png"
          alt="Star Value"
          className="w-7 h-7 object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      {!compact && (
        <div className="min-w-0 leading-none">
          <div
            className={`font-display font-bold tracking-tight text-[15px] whitespace-nowrap ${
              inverted ? "text-white" : "text-foreground"
            }`}
          >
            Star Value
          </div>
          <div
            className={`text-[11px] font-medium mt-0.5 whitespace-nowrap ${
              inverted ? "text-slate-300" : "text-muted-foreground"
            }`}
          >
            Kenya Credit
          </div>
        </div>
      )}
    </div>
  )
}
