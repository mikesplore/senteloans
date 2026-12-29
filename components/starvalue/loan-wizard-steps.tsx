"use client"

import React from "react"
import type { LoanProduct } from "@/lib/starvalue/types"
import type { LoanApplicationDraft } from "@/lib/starvalue/draft"
import { calculateMonthlyPayment, formatKES } from "@/lib/starvalue/format"
import { MediaCaptureField } from "./media-capture-field"

const inputCls =
  "w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
const labelCls = "block text-xs font-semibold text-foreground mb-1"

export function LoanWizardStep2({
  draft,
  updateDraft,
  product,
}: {
  draft: LoanApplicationDraft
  updateDraft: (patch: Partial<LoanApplicationDraft>) => void
  product?: LoanProduct
}) {
  const principal = Number(draft.principalKES) || 0
  const tenure = Math.max(1, Number(draft.tenureMonths) || product?.minTenureMonths || 1)
  const calc = calculateMonthlyPayment(
    principal,
    product?.interestRateAnnual || 18,
    tenure,
  )
  const feeKES = Math.round(principal * ((product?.processingFeePct || 0) / 100))

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-card border border-border p-4 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          Loan amount and schedule
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Principal amount (KES) *</label>
            <input
              type="number"
              min={product?.minAmountKES || 1000}
              max={product?.maxAmountKES || 5000000}
              value={draft.principalKES}
              onChange={(e) => updateDraft({ principalKES: e.target.value })}
              placeholder={product ? `e.g. ${product.minAmountKES}` : "e.g. 20000"}
              className={`${inputCls} tabular-nums`}
            />
            {product && (
              <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
                Allowed: {formatKES(product.minAmountKES)} to {formatKES(product.maxAmountKES)}
              </p>
            )}
          </div>
          <div>
            <label className={labelCls}>Tenure (months) *</label>
            <input
              type="number"
              min={product?.minTenureMonths || 1}
              max={product?.maxTenureMonths || 36}
              value={draft.tenureMonths}
              onChange={(e) => updateDraft({ tenureMonths: e.target.value })}
              placeholder="e.g. 6"
              className={`${inputCls} tabular-nums`}
            />
            {product && (
              <p className="text-[11px] text-muted-foreground mt-1 tabular-nums">
                Allowed: {product.minTenureMonths} to {product.maxTenureMonths} months
              </p>
            )}
          </div>
          <div>
            <label className={labelCls}>Repayment frequency</label>
            <select
              value={draft.frequency}
              onChange={(e) =>
                updateDraft({ frequency: e.target.value as "weekly" | "monthly" })
              }
              className={inputCls}
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Purpose of loan *</label>
            <textarea
              rows={2}
              maxLength={240}
              value={draft.purpose}
              onChange={(e) => updateDraft({ purpose: e.target.value })}
              placeholder="e.g. Restock fast-moving hardware items for Q1 demand"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-to-br from-[#0B3D38] to-[#136A5F] text-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
        <div>
          <p className="text-emerald-100/75">Est. monthly</p>
          <p className="font-display text-base font-bold mt-0.5">{formatKES(calc.monthlyKES)}</p>
        </div>
        <div>
          <p className="text-emerald-100/75">Total interest</p>
          <p className="font-display text-base font-bold mt-0.5">{formatKES(calc.totalInterestKES)}</p>
        </div>
        <div>
          <p className="text-emerald-100/75">Processing fee</p>
          <p className="font-display text-base font-bold mt-0.5">{formatKES(feeKES)}</p>
        </div>
        <div>
          <p className="text-emerald-100/75">Total repayable</p>
          <p className="font-display text-base font-bold mt-0.5 text-[#F6B81A]">
            {formatKES(calc.totalKES)}
          </p>
        </div>
      </section>
    </div>
  )
}

export function LoanWizardStep3({
  draft,
  updateDraft,
}: {
  draft: LoanApplicationDraft
  updateDraft: (patch: Partial<LoanApplicationDraft>) => void
}) {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-card border border-border p-4 space-y-3.5">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          Collateral / Security
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Security type *</label>
            <select
              value={draft.collateralType}
              onChange={(e) => updateDraft({ collateralType: e.target.value })}
              className={inputCls}
            >
              <option value="Business stock">Business stock</option>
              <option value="Household assets">Household assets</option>
              <option value="Motorbike / Vehicle logbook">Motorbike / Vehicle logbook</option>
              <option value="Chattels / Equipment">Chattels / Equipment</option>
              <option value="Savings / Shares">Savings / Shares</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Estimated value (KES)</label>
            <input
              type="number"
              min="0"
              value={draft.collateralValueKES}
              onChange={(e) => updateDraft({ collateralValueKES: e.target.value })}
              placeholder="e.g. 50000"
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Security description *</label>
            <textarea
              rows={2}
              value={draft.collateralDescription}
              onChange={(e) => updateDraft({ collateralDescription: e.target.value })}
              placeholder="Describe make, quantity, serial number, or condition"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
            />
          </div>
        </div>
        <MediaCaptureField
          label="Security photo"
          value={draft.collateralPhotoUrl}
          onChange={(val) => updateDraft({ collateralPhotoUrl: val })}
        />
      </section>

      <section className="rounded-2xl bg-card border border-border p-4 space-y-3.5">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          Guarantor details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Guarantor full name *</label>
            <input
              value={draft.guarantorName}
              onChange={(e) => updateDraft({ guarantorName: e.target.value })}
              placeholder="e.g. Peter Otieno"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Guarantor phone *</label>
            <input
              type="tel"
              value={draft.guarantorPhone}
              onChange={(e) => updateDraft({ guarantorPhone: e.target.value })}
              placeholder="0722 000 000"
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Guarantor National ID</label>
            <input
              value={draft.guarantorId}
              onChange={(e) => updateDraft({ guarantorId: e.target.value })}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Relationship</label>
            <input
              value={draft.guarantorRelationship}
              onChange={(e) => updateDraft({ guarantorRelationship: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
