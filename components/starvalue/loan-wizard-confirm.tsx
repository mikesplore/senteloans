"use client"

import React from "react"
import type { LoanProduct } from "@/lib/starvalue/types"
import type { LoanApplicationDraft } from "@/lib/starvalue/draft"
import { calculateMonthlyPayment, formatKES } from "@/lib/starvalue/format"

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-border/60 last:border-b-0 text-xs">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="font-semibold text-foreground text-right break-words">{value}</span>
    </div>
  )
}

export function LoanWizardStep4({
  draft,
  product,
}: {
  draft: LoanApplicationDraft
  product?: LoanProduct
}) {
  const principal = Number(draft.principalKES) || 0
  const tenure = Math.max(1, Number(draft.tenureMonths) || 1)
  const calc = calculateMonthlyPayment(principal, product?.interestRateAnnual || 18, tenure)

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-card border border-border p-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300 mb-2">
          Applicant summary
        </h2>
        <ReviewRow label="Name" value={`${draft.firstName} ${draft.surname}`.trim() || "Not set"} />
        <ReviewRow label="Phone" value={draft.phone || "Not set"} />
        <ReviewRow label="National ID" value={draft.nationalId || "Not set"} />
        <ReviewRow label="Location" value={draft.location || "Not set"} />
        <ReviewRow
          label="Business GPS"
          value={
            draft.businessGps
              ? `${draft.businessGps.lat.toFixed(5)}, ${draft.businessGps.lng.toFixed(5)}`
              : "Not captured"
          }
        />
        <ReviewRow
          label="Business photo"
          value={draft.businessPhotoUrl ? "Attached" : "Not attached"}
        />
      </section>

      <section className="rounded-2xl bg-card border border-border p-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300 mb-2">
          Loan terms
        </h2>
        <ReviewRow label="Product" value={product?.name || "Not selected"} />
        <ReviewRow label="Principal" value={formatKES(principal)} />
        <ReviewRow label="Tenure" value={`${tenure} months (${draft.frequency})`} />
        <ReviewRow label="Est. monthly payment" value={formatKES(calc.monthlyKES)} />
        <ReviewRow label="Total repayable" value={formatKES(calc.totalKES)} />
        <ReviewRow label="Purpose" value={draft.purpose || "Not set"} />
      </section>

      <section className="rounded-2xl bg-card border border-border p-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300 mb-2">
          Security and guarantor
        </h2>
        <ReviewRow label="Collateral type" value={draft.collateralType} />
        <ReviewRow label="Description" value={draft.collateralDescription || "Not set"} />
        <ReviewRow
          label="Estimated value"
          value={
            draft.collateralValueKES ? formatKES(Number(draft.collateralValueKES)) : "Not provided"
          }
        />
        <ReviewRow
          label="Guarantor"
          value={
            draft.guarantorName
              ? `${draft.guarantorName} (${draft.guarantorPhone || "No phone"})`
              : "Not set"
          }
        />
      </section>
    </div>
  )
}
