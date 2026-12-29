"use client"

import React from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { BottomSheet } from "./bottom-sheet"

interface ConfirmActionModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: "danger" | "success" | "primary"
  loading?: boolean
}

export function ConfirmActionModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  loading = false,
}: ConfirmActionModalProps) {
  const confirmBg =
    variant === "danger"
      ? "bg-rose-600 hover:bg-rose-700 text-white"
      : "bg-[#0E4D45] hover:bg-[#0B3D37] text-white"

  return (
    <BottomSheet open={open} onClose={onClose} title={title} maxWidth="sm:max-w-sm">
      <div className="space-y-4 text-center sm:text-left">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <div className="pt-2 flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="min-w-0 flex-1 min-h-11 px-3 py-2 rounded-xl border border-border text-xs leading-snug font-semibold text-foreground hover:bg-muted cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`min-w-0 flex-1 min-h-11 px-3 py-2 rounded-xl text-xs leading-snug font-semibold cursor-pointer inline-flex items-center justify-center gap-2 text-center ${confirmBg} disabled:opacity-50`}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
