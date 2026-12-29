"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { LoanProduct, PublicUser } from "@/lib/starvalue/types"
import { calculateMonthlyPayment, formatKES, formatKESCompact } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { BottomSheet } from "./bottom-sheet"
import { ConfirmActionModal } from "./confirm-action-modal"

export function BorrowerApplyClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const router = useRouter()
  const [products, setProducts] = useState<LoanProduct[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [amount, setAmount] = useState(50000)
  const [tenure, setTenure] = useState(6)
  const [purpose, setPurpose] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submittedCode, setSubmittedCode] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    fetch("/api/sv/products", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        const active = ((json.products || []) as LoanProduct[]).filter((p) => p.active)
        setProducts(active)
        if (active[0]) {
          setSelectedId(active[0].id)
          setAmount(Math.min(100000, active[0].maxAmountKES))
          setTenure(Math.min(6, active[0].maxTenureMonths))
        }
      })
      .catch(() => toast.error("Could not load loan products."))
      .finally(() => setLoading(false))
  }, [])

  const product = products.find((p) => p.id === selectedId) || null
  const calc = product
    ? calculateMonthlyPayment(amount, product.interestRateAnnual, tenure)
    : { monthlyKES: 0, totalKES: 0, totalInterestKES: 0 }

  const selectProduct = (p: LoanProduct) => {
    setSelectedId(p.id)
    setAmount((prev) => Math.max(p.minAmountKES, Math.min(p.maxAmountKES, prev)))
    setTenure((prev) => Math.max(p.minTenureMonths, Math.min(p.maxTenureMonths, prev)))
  }

  const executeSubmit = async () => {
    if (!product) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/sv/loans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({
          productId: product.id,
          principalKES: amount,
          tenureMonths: tenure,
          purpose,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not submit application.")
        return
      }
      setSubmittedCode(data.loan.code)
      toast.success(`Application ${data.loan.code} submitted.`)
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Apply for a Loan"
      subtitle="Pick a Kenyan loan product and calculate your monthly M-Pesa repayment instantly."
    >
      {submittedCode ? (
        <div className="max-w-lg mx-auto rounded-3xl bg-card border border-border p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground">Application Submitted</h2>
          <p className="text-sm text-muted-foreground">
            Reference <span className="font-mono font-semibold text-foreground">{submittedCode}</span> has been sent to your assigned Star Value Loan Officer for fast review.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => router.push("/borrower/loans")}
              className="flex-1 h-11 rounded-xl bg-[#0B1F3A] dark:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
            >
              Track My Loans
            </button>
            <button
              type="button"
              onClick={() => router.push("/borrower")}
              className="h-11 px-5 rounded-xl border border-border text-sm font-semibold text-foreground cursor-pointer"
            >
              Home
            </button>
          </div>
        </div>
      ) : loading || !product ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading loan products…</span>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!purpose.trim()) {
              toast.error("Please enter the purpose of financing.")
              return
            }
            setConfirmOpen(true)
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          <div className="lg:col-span-7 space-y-5">
            {/* Product Picker */}
            <section>
              <label className="block text-xs font-semibold text-muted-foreground mb-2.5">
                1. Choose loan product
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {products.map((p) => {
                  const selected = p.id === selectedId
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectProduct(p)}
                      className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                        selected
                          ? "border-[#0B1F3A] dark:border-emerald-500 bg-card ring-1 ring-[#0B1F3A] dark:ring-emerald-500"
                          : "border-border bg-card hover:bg-muted/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-sm font-bold text-foreground">{p.name}</p>
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                          {p.interestRateAnnual}% p.a.
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-snug">{p.description}</p>
                      <p className="text-[11px] font-medium text-muted-foreground mt-2.5 tabular-nums">
                        {formatKESCompact(p.minAmountKES)} – {formatKESCompact(p.maxAmountKES)} · {p.minTenureMonths}–{p.maxTenureMonths} mo
                      </p>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Amount & Tenure */}
            <section className="rounded-2xl bg-card border border-border p-5 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="loan-amount" className="text-xs font-semibold text-muted-foreground">
                    2. Loan Amount (KES)
                  </label>
                  <span className="font-display text-lg font-bold text-foreground tabular-nums">
                    {formatKES(amount)}
                  </span>
                </div>
                <input
                  id="loan-amount"
                  type="range"
                  min={product.minAmountKES}
                  max={product.maxAmountKES}
                  step={5000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                  <span>{formatKESCompact(product.minAmountKES)}</span>
                  <span>{formatKESCompact(product.maxAmountKES)}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="loan-tenure" className="text-xs font-semibold text-muted-foreground">
                    3. Repayment Period
                  </label>
                  <span className="font-display text-lg font-bold text-foreground tabular-nums">
                    {tenure} month{tenure === 1 ? "" : "s"}
                  </span>
                </div>
                <input
                  id="loan-tenure"
                  type="range"
                  min={product.minTenureMonths}
                  max={product.maxTenureMonths}
                  step={1}
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                  <span>{product.minTenureMonths} mo</span>
                  <span>{product.maxTenureMonths} mo</span>
                </div>
              </div>

              <div>
                <label htmlFor="loan-purpose" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                  4. Purpose of financing
                </label>
                <textarea
                  id="loan-purpose"
                  rows={3}
                  required
                  minLength={5}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g. Restocking retail inventory, dairy inputs, or emergency working capital"
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                />
              </div>
            </section>
          </div>

          {/* Live Summary Card */}
          <aside className="lg:col-span-5 h-fit rounded-2xl bg-[#0B1F3A] text-white p-6 space-y-5 lg:sticky lg:top-8">
            <div>
              <p className="text-xs font-medium text-slate-300">Estimated Monthly Installment</p>
              <p className="font-display text-3xl font-bold tracking-tight mt-1 tabular-nums">
                {formatKES(calc.monthlyKES)}
              </p>
              <p className="text-xs text-emerald-300 mt-1">
                {product.name} · {product.interestRateAnnual}% p.a. reducing balance
              </p>
            </div>

            <div className="space-y-2.5 text-xs border-t border-white/15 pt-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-300">Principal Amount</span>
                <span className="font-semibold">{formatKES(amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Total Interest</span>
                <span className="font-semibold">{formatKES(calc.totalInterestKES)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Processing Fee ({product.processingFeePct}%)</span>
                <span className="font-semibold">
                  {formatKES(Math.round((amount * product.processingFeePct) / 100))}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-white/15 text-sm">
                <span className="text-slate-200 font-medium">Total Repayable</span>
                <span className="font-display font-bold">{formatKES(calc.totalKES)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042117] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <span>Review Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </form>
      )}

      {/* Confirmation Guard for Loan Application */}
      <ConfirmActionModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setConfirmOpen(false)
          await executeSubmit()
        }}
        title="Confirm Loan Application"
        description={`Submit application for ${product?.name}: ${formatKES(amount)} over ${tenure} months? Estimated monthly payment is ${formatKES(calc.monthlyKES)}.`}
        confirmText="Yes, Submit Application"
        variant="success"
        loading={submitting}
      />
    </AppShell>
  )
}
