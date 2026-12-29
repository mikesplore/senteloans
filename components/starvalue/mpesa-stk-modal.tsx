"use client"

import React, { useEffect, useState } from "react"
import { CheckCircle2, Loader2, ShieldCheck, Smartphone, X } from "lucide-react"
import { toast } from "sonner"
import { formatKES, formatPhoneDisplay } from "@/lib/starvalue/format"

interface MpesaStkModalProps {
  open: boolean
  onClose: () => void
  onSuccess?: () => void
  loanId?: string
  loanCode?: string
  mode?: "repayment" | "savings"
  defaultAmountKES?: number
  maxAmountKES?: number
  defaultPhone?: string
  allowManualMethods?: boolean
  borrowerName?: string
}

type Step = "form" | "prompting" | "confirmed"

export function MpesaStkModal({
  open,
  onClose,
  onSuccess,
  loanId,
  loanCode,
  mode = "repayment",
  defaultAmountKES = 5000,
  maxAmountKES,
  defaultPhone = "",
  allowManualMethods = false,
  borrowerName,
}: MpesaStkModalProps) {
  const [amount, setAmount] = useState(String(Math.round(defaultAmountKES)))
  const [phone, setPhone] = useState(defaultPhone)
  const [method, setMethod] = useState<"M-Pesa" | "Bank Transfer" | "Cash">("M-Pesa")
  const [step, setStep] = useState<Step>("form")
  const [receipt, setReceipt] = useState<string>("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setAmount(String(Math.max(100, Math.round(defaultAmountKES))))
      setPhone(defaultPhone || "")
      setMethod("M-Pesa")
      setStep("form")
      setError("")
      setReceipt("")
    }
  }, [open, defaultAmountKES, defaultPhone])

  if (!open) return null

  const numericAmount = Number(amount)
  const presets =
    mode === "savings"
      ? [1000, 2500, 5000, 10000]
      : maxAmountKES
        ? [
            Math.min(maxAmountKES, Math.round(defaultAmountKES)),
            Math.min(maxAmountKES, Math.round(defaultAmountKES / 2)),
            maxAmountKES,
          ].filter((v, i, arr) => v > 0 && arr.indexOf(v) === i)
        : [2000, 5000, 10000]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setError("Enter an amount of at least KES 10.")
      return
    }
    if (method === "M-Pesa" && phone.replace(/\D/g, "").length < 9) {
      setError("Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678).")
      return
    }

    setSubmitting(true)
    if (method === "M-Pesa") {
      setStep("prompting")
    }

    try {
      // Brief pause so user clearly sees the Safaricom STK prompt step
      if (method === "M-Pesa") {
        await new Promise((r) => setTimeout(r, 1100))
      }

      const endpoint =
        mode === "savings" ? "/api/sv/transactions" : `/api/sv/loans/${loanId}/repay`
      const payload =
        mode === "savings"
          ? { amountKES: numericAmount, phone }
          : { amountKES: numericAmount, phone, method }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setStep("form")
        setError(data.error || "Could not process payment.")
        return
      }

      setReceipt(data.mpesaReceipt || data.transaction?.reference || "CONFIRMED")
      setStep("confirmed")
      toast.success(
        method === "M-Pesa"
          ? `Payment confirmed · ${data.mpesaReceipt || "M-Pesa"}`
          : "Repayment recorded.",
      )
      onSuccess?.()
    } catch {
      setStep("form")
      setError("Network error. Check your connection and try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs sm:p-4"
      onClick={step === "prompting" ? undefined : onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-border flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-foreground leading-tight">
                {mode === "savings" ? "Deposit Savings via M-Pesa" : "M-Pesa Express Payment"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                {loanCode ? `Account ${loanCode}` : "Star Value Paybill"}
                {borrowerName ? ` · ${borrowerName}` : ""}
              </p>
            </div>
          </div>
          {step !== "prompting" && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment sheet"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5 pb-safe">
          {step === "form" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {allowManualMethods && mode === "repayment" && (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                    Payment Channel
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-muted rounded-xl">
                    {(["M-Pesa", "Bank Transfer", "Cash"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMethod(m)}
                        className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          method === m
                            ? "bg-card text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {m === "Bank Transfer" ? "Bank" : m}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="mpesa-amount" className="text-xs font-semibold text-muted-foreground">
                    Amount (KES)
                  </label>
                  {maxAmountKES !== undefined && (
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      Balance: {formatKES(maxAmountKES)}
                    </span>
                  )}
                </div>
                <input
                  id="mpesa-amount"
                  type="number"
                  inputMode="numeric"
                  min={10}
                  max={maxAmountKES}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full h-12 rounded-xl border border-border bg-background px-4 font-display text-lg font-bold text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
                  required
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {presets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(String(val))}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                        Number(amount) === val
                          ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "border-border bg-muted/50 text-foreground hover:bg-muted"
                      }`}
                    >
                      {formatKES(val)}
                    </button>
                  ))}
                </div>
              </div>

              {method === "M-Pesa" && (
                <div>
                  <label htmlFor="mpesa-phone" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                    Safaricom / M-Pesa Phone Number
                  </label>
                  <input
                    id="mpesa-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="0712 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
                    required
                  />
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {method === "M-Pesa"
                    ? `Send STK Prompt · ${formatKES(Number.isFinite(numericAmount) ? numericAmount : 0)}`
                    : `Record ${formatKES(Number.isFinite(numericAmount) ? numericAmount : 0)}`}
                </span>
              </button>
              <p className="text-[11px] text-center text-muted-foreground">
                {method === "M-Pesa"
                  ? "Secured via Safaricom M-Pesa Daraja gateway."
                  : "Recorded directly to the borrower's ledger."}
              </p>
            </form>
          )}

          {step === "prompting" && (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>
              <div>
                <h4 className="font-display text-lg font-bold text-foreground">
                  Check your phone
                </h4>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
                  Enter your M-Pesa PIN on{" "}
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatPhoneDisplay(phone)}
                  </span>{" "}
                  to confirm <span className="font-semibold text-foreground tabular-nums">{formatKES(numericAmount)}</span>.
                </p>
              </div>
            </div>
          )}

          {step === "confirmed" && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-display text-lg font-bold text-foreground">
                  Payment confirmed
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-semibold text-foreground tabular-nums">{formatKES(numericAmount)}</span>{" "}
                  applied to {mode === "savings" ? "your Star Value savings" : loanCode || "loan balance"}.
                </p>
              </div>
              <div className="rounded-xl bg-muted/70 px-4 py-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium">Reference Code</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">{receipt}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-xl bg-[#0B1F3A] dark:bg-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
