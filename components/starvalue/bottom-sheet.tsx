"use client"

import React, { useEffect } from "react"
import { X } from "lucide-react"

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  maxWidth?: string
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "sm:max-w-lg",
}: BottomSheetProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-none ${maxWidth} rounded-t-3xl sm:rounded-2xl bg-card border border-border shadow-2xl max-h-[90dvh] sm:max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Indicator Bar for Mobile */}
        <div className="w-12 h-1.5 rounded-full bg-border mx-auto mt-3 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-border flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-foreground leading-tight">{title}</h3>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-0.5 leading-snug truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto flex-1 pb-safe space-y-4">
          {children}
        </div>
      </div>
    </div>
  )
}
