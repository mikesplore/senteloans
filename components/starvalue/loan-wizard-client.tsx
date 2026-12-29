"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"
import type { LoanProduct, PublicUser } from "@/lib/starvalue/types"
import {
  clearLoanDraft,
  EMPTY_LOAN_DRAFT,
  loadLoanDraft,
  saveLoanDraft,
  validateLoanStep,
  type LoanApplicationDraft,
} from "@/lib/starvalue/draft"
import { formatLocalPhone } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { LoanWizardStep1 } from "./loan-wizard-step1"
import { LoanWizardStep2, LoanWizardStep3 } from "./loan-wizard-steps"
import { LoanWizardStep4 } from "./loan-wizard-confirm"

const STEPS: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
  { num: 1, label: "Applicant" },
  { num: 2, label: "Loan" },
  { num: 3, label: "Security" },
  { num: 4, label: "Confirm" },
]

export function LoanWizardClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const prefillBorrowerId = searchParams.get("borrowerId") || ""

  const [draft, setDraft] = useState<LoanApplicationDraft>(EMPTY_LOAN_DRAFT)
  const [products, setProducts] = useState<LoanProduct[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const saved = loadLoanDraft()
    if (saved) setDraft(saved)
    setHydrated(true)

    fetch("/api/sv/products", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setProducts((json.products || []).filter((p: LoanProduct) => p.active))
      })
      .catch(() => toast.error("Unable to load loan products."))
  }, [])

  useEffect(() => {
    if (!hydrated || !prefillBorrowerId) return
    fetch(`/api/sv/users/${prefillBorrowerId}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json?.user) return
        const b = json.user as PublicUser
        setDraft((prev) => ({
          ...prev,
          borrowerId: b.id,
          firstName: b.firstName || b.name.split(" ")[0] || "",
          surname: b.surname || b.name.split(" ").slice(1).join(" ") || "",
          nationalId: b.nationalId || "",
          phone: formatLocalPhone(b.phone),
          location: b.location || b.county || "",
          businessGps: b.gps || prev.businessGps,
          businessPhotoUrl: b.businessPhotoUrl || prev.businessPhotoUrl,
        }))
      })
      .catch(() => {
        // Ignore non-fatal prefill error
      })
  }, [hydrated, prefillBorrowerId])

  useEffect(() => {
    if (hydrated) saveLoanDraft(draft)
  }, [draft, hydrated])

  const updateDraft = (patch: Partial<LoanApplicationDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }))
  }

  const product = products.find((p) => p.id === draft.productId)

  const checkStep = (stepNum: 1 | 2 | 3) => {
    const err = validateLoanStep(draft, stepNum, product)
    if (err) {
      toast.error(err)
      return false
    }
    return true
  }

  const handleNext = () => {
    if (draft.step < 4 && checkStep(draft.step as 1 | 2 | 3)) {
      updateDraft({ step: (draft.step + 1) as 1 | 2 | 3 | 4 })
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleSubmit = async () => {
    if (!checkStep(1) || !checkStep(2) || !checkStep(3)) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/sv/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "StarValue" },
        body: JSON.stringify({
          borrowerId: draft.borrowerId,
          productId: draft.productId,
          principalKES: Number(draft.principalKES),
          tenureMonths: Number(draft.tenureMonths),
          frequency: draft.frequency,
          purpose: draft.purpose.trim(),
          businessPhotoUrl: draft.businessPhotoUrl || undefined,
          businessGps: draft.businessGps,
          collateral: {
            type: draft.collateralType,
            description: draft.collateralDescription.trim(),
            estimatedValueKES: draft.collateralValueKES
              ? Number(draft.collateralValueKES)
              : undefined,
            photoUrl: draft.collateralPhotoUrl || undefined,
          },
          guarantor: {
            name: draft.guarantorName.trim(),
            phone: draft.guarantorPhone.trim(),
            nationalId: draft.guarantorId.trim() || undefined,
            relationship: draft.guarantorRelationship.trim() || undefined,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not submit loan application.")
        return
      }
      clearLoanDraft()
      toast.success(`Loan application ${data.loan.code} submitted.`)
      router.push(`/manager/borrowers/${draft.borrowerId}`)
    } catch {
      toast.error("Network error while submitting application.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleClearDraft = () => {
    clearLoanDraft()
    setDraft(EMPTY_LOAN_DRAFT)
    toast.success("Draft cleared.")
  }

  return (
    <AppShell user={user} branchName={branchName}>
      <div className="max-w-3xl mx-auto space-y-4 pb-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/manager"
              aria-label="Back to dashboard"
              className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-foreground truncate">
                New loan application
              </h1>
              <p className="text-[11px] text-muted-foreground">Draft saves automatically on this device</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearDraft}
            className="h-9 px-3 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-rose-600 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear draft</span>
          </button>
        </div>

        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const active = draft.step === s.num
            const done = draft.step > s.num
            return (
              <li key={s.num}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.num <= draft.step) updateDraft({ step: s.num })
                  }}
                  className={`w-full rounded-xl border px-2 py-2.5 text-center transition-colors ${
                    active
                      ? "bg-[#0E4D45] border-[#0E4D45] text-white"
                      : done
                        ? "bg-[#E4F2EF] border-[#0E4D45]/30 text-[#0E4D45] cursor-pointer"
                        : "bg-card border-border text-muted-foreground"
                  }`}
                >
                  <p className="text-[10px] font-bold tabular-nums">Step {s.num}</p>
                  <p className="text-xs font-semibold truncate">{s.label}</p>
                </button>
              </li>
            )
          })}
        </ol>

        {draft.step === 1 && (
          <LoanWizardStep1
            draft={draft}
            updateDraft={updateDraft}
            products={products}
            onSelectBorrower={(b) =>
              updateDraft({
                borrowerId: b.id,
                firstName: b.firstName || b.name.split(" ")[0] || "",
                surname: b.surname || b.name.split(" ").slice(1).join(" ") || "",
                nationalId: b.nationalId || "",
                phone: formatLocalPhone(b.phone),
                location: b.location || b.county || "",
                businessGps: b.gps || draft.businessGps,
                businessPhotoUrl: b.businessPhotoUrl || draft.businessPhotoUrl,
              })
            }
          />
        )}
        {draft.step === 2 && (
          <LoanWizardStep2 draft={draft} updateDraft={updateDraft} product={product} />
        )}
        {draft.step === 3 && <LoanWizardStep3 draft={draft} updateDraft={updateDraft} />}
        {draft.step === 4 && <LoanWizardStep4 draft={draft} product={product} />}

        <div className="sticky bottom-0 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 sm:py-0 sm:pt-2 bg-background/95 backdrop-blur border-t border-border sm:border-0 flex items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={draft.step === 1 || submitting}
            onClick={() => updateDraft({ step: Math.max(1, draft.step - 1) as 1 | 2 | 3 | 4 })}
            className="h-12 px-5 rounded-2xl border border-border bg-card hover:bg-muted text-sm font-semibold text-foreground inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {draft.step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 sm:flex-none sm:min-w-[180px] h-12 px-6 rounded-2xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="flex-1 sm:flex-none sm:min-w-[210px] h-12 px-6 rounded-2xl bg-[#0E4D45] hover:bg-[#0b3d37] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{submitting ? "Submitting..." : "Submit application"}</span>
            </button>
          )}
        </div>
      </div>
    </AppShell>
  )
}
