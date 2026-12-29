"use client"

import React, { useEffect, useState } from "react"
import { Check, Loader2, Search, User } from "lucide-react"
import type { LoanProduct, PublicUser } from "@/lib/starvalue/types"
import type { LoanApplicationDraft } from "@/lib/starvalue/draft"
import { formatKES, formatLocalPhone, maskNationalId } from "@/lib/starvalue/format"
import { MediaCaptureField } from "./media-capture-field"
import { GpsCaptureCard } from "./gps-capture-card"

interface BorrowerOption extends PublicUser {
  clientCode?: string
  branchName?: string
}

const inputCls =
  "w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
const labelCls = "block text-xs font-semibold text-foreground mb-1"

export function LoanWizardStep1({
  draft,
  updateDraft,
  products,
  onSelectBorrower,
}: {
  draft: LoanApplicationDraft
  updateDraft: (patch: Partial<LoanApplicationDraft>) => void
  products: LoanProduct[]
  onSelectBorrower: (b: BorrowerOption) => void
}) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<BorrowerOption[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    let active = true
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const params = new URLSearchParams({ role: "borrower" })
        if (query.trim()) params.set("q", query.trim())
        const res = await fetch(`/api/sv/users?${params.toString()}`, { cache: "no-store" })
        if (!res.ok) return
        const data = await res.json()
        if (active) {
          setResults((data.users || []).filter((u: BorrowerOption) => u.role === "borrower").slice(0, 6))
        }
      } finally {
        if (active) setSearching(false)
      }
    }, 180)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [query])

  const selectedProduct = products.find((p) => p.id === draft.productId)

  return (
    <div className="space-y-4">
      {/* Existing Borrower Search */}
      <section className="rounded-2xl bg-card border border-border p-4 space-y-3">
        <div>
          <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
            Select existing borrower
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Search by name, phone number, or National ID to fill particulars.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search borrower..."
            className="w-full h-11 rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
          />
        </div>

        {searching ? (
          <div className="py-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Finding borrowers...</span>
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
            {results.map((b) => {
              const selected = draft.borrowerId === b.id
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBorrower(b)}
                  className={`w-full text-left rounded-xl border p-3 flex items-center gap-3 cursor-pointer transition-colors ${
                    selected
                      ? "border-[#0E4D45] bg-[#E4F2EF]/60 dark:bg-emerald-950/40"
                      : "border-border bg-background hover:border-[#0E4D45]/40"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#0E4D45]/10 text-[#0E4D45] dark:text-emerald-300 flex items-center justify-center shrink-0">
                    {selected ? <Check className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-foreground truncate">{b.name}</p>
                    <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                      {formatLocalPhone(b.phone)} | {maskNationalId(b.nationalId)} | {b.branchName || "Branch"}
                    </p>
                  </div>
                </button>
              )
            })}
            {results.length === 0 && (
              <p className="text-xs text-muted-foreground py-2">No matching borrowers found.</p>
            )}
          </div>
        )}
      </section>

      {/* Review Particulars */}
      <section className="rounded-2xl bg-card border border-border p-4 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          Applicant particulars
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>First name</label>
            <input
              value={draft.firstName}
              onChange={(e) => updateDraft({ firstName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Surname</label>
            <input
              value={draft.surname}
              onChange={(e) => updateDraft({ surname: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>National ID</label>
            <input
              value={draft.nationalId}
              onChange={(e) => updateDraft({ nationalId: e.target.value })}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              value={draft.phone}
              onChange={(e) => updateDraft({ phone: e.target.value })}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Location</label>
            <input
              value={draft.location}
              onChange={(e) => updateDraft({ location: e.target.value })}
              placeholder="Area or trading center"
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* Business Photo + GPS */}
      <section className="rounded-2xl bg-card border border-border p-4 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          Business verification
        </h2>
        <MediaCaptureField
          label="Business photo"
          value={draft.businessPhotoUrl}
          onChange={(val) => updateDraft({ businessPhotoUrl: val })}
          hint="Capture the storefront or stock inside the premises."
        />
        <GpsCaptureCard
          title="Business GPS pin"
          description="Verify the loan officer visited the business location."
          buttonLabel="Capture business GPS"
          value={draft.businessGps}
          onChange={(pt) => updateDraft({ businessGps: pt })}
          darkHeader
        />
      </section>

      {/* Loan Product Selector */}
      <section className="rounded-2xl bg-card border border-border p-4 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          Loan product
        </h2>
        <div>
          <label className={labelCls}>Select product *</label>
          <select
            value={draft.productId}
            onChange={(e) => {
              const prod = products.find((p) => p.id === e.target.value)
              updateDraft({
                productId: e.target.value,
                frequency: prod?.frequency || "monthly",
                tenureMonths:
                  draft.tenureMonths ||
                  String(prod?.defaultTermValue || prod?.minTenureMonths || 3),
              })
            }}
            className={inputCls}
          >
            <option value="">Choose a loan product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.rateLabel || `${p.interestRateAnnual}%`})
              </option>
            ))}
          </select>
        </div>

        {selectedProduct && (
          <div className="rounded-xl bg-[#F2F7F5] dark:bg-emerald-950/30 border border-[#0E4D45]/20 p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div>
              <p className="text-muted-foreground">Rate</p>
              <p className="font-bold text-foreground mt-0.5">
                {selectedProduct.rateLabel || `${selectedProduct.interestRateAnnual}% p.a.`}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Term</p>
              <p className="font-bold text-foreground mt-0.5">
                {selectedProduct.termLabel ||
                  `${selectedProduct.minTenureMonths}-${selectedProduct.maxTenureMonths} mos`}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Frequency</p>
              <p className="font-bold text-foreground mt-0.5 capitalize">
                {selectedProduct.frequency || "Monthly"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Min to Max</p>
              <p className="font-bold text-foreground mt-0.5">
                {formatKES(selectedProduct.minAmountKES)} - {formatKES(selectedProduct.maxAmountKES)}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
