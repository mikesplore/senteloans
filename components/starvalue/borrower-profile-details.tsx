"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Briefcase, FileText, Landmark, ShieldCheck, Users } from "lucide-react"
import type { Loan, PublicUser, Transaction } from "@/lib/starvalue/types"
import { formatDateShort, formatKES, formatLocalPhone } from "@/lib/starvalue/format"
import { StatusText } from "./status-text"

interface EnrichedBorrower extends PublicUser {
  clientCode?: string
  branchName: string
  managerName: string
  managerPhone?: string
}

type TabKey = "loans" | "business" | "kin" | "notes"

function Field({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold text-foreground mt-0.5 break-words">
        {value !== undefined && value !== null && String(value).trim() !== "" ? value : "Not provided"}
      </p>
    </div>
  )
}

function Thumb({ label, url }: { label: string; url?: string }) {
  if (!url) return null
  const isImage = url.startsWith("data:image/") || /\.(png|jpe?g|webp)$/i.test(url)
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-2 flex items-center gap-2.5">
      {isImage ? (
        <img
          src={url}
          alt={label}
          className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
        />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-[#0E4D45]/10 text-[#0E4D45] flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">{label}</p>
        <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Attached</p>
      </div>
    </div>
  )
}

export function BorrowerProfileDetails({
  borrower,
  loans,
  transactions,
}: {
  borrower: EnrichedBorrower
  loans: Loan[]
  transactions: Transaction[]
}) {
  const [tab, setTab] = useState<TabKey>("loans")

  const tabs: Array<{ id: TabKey; label: string; icon: React.ReactNode }> = [
    { id: "loans", label: `Loans (${loans.length})`, icon: <Landmark className="w-3.5 h-3.5" /> },
    { id: "business", label: "Business", icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: "kin", label: "Next of Kin", icon: <Users className="w-3.5 h-3.5" /> },
    { id: "notes", label: "Docs & Notes", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ]

  return (
    <section className="rounded-2xl bg-card border border-border overflow-hidden">
      <div className="flex overflow-x-auto border-b border-border bg-muted/30 p-1.5 gap-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              tab === item.id
                ? "bg-[#0E4D45] text-white"
                : "text-muted-foreground hover:text-foreground hover:bg-card"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === "loans" && (
          <div className="space-y-3">
            {loans.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-sm font-semibold text-foreground">No loans yet</p>
                <p className="text-xs text-muted-foreground">
                  Start an application to originate a loan for {borrower.name}.
                </p>
              </div>
            ) : (
              loans.map((loan) => (
                <Link
                  key={loan.id}
                  href={`/manager/loans?focus=${loan.id}`}
                  className="block rounded-xl border border-border bg-background/60 p-3.5 hover:border-[#0E4D45]/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-foreground truncate">
                        {loan.productName}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums mt-0.5">
                        {loan.code} | Applied {formatDateShort(loan.appliedAt)}
                      </p>
                    </div>
                    <StatusText status={loan.status} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-border/70 text-xs tabular-nums">
                    <div>
                      <p className="text-[10px] text-muted-foreground">Principal</p>
                      <p className="font-bold text-foreground">{formatKES(loan.principalKES)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Repaid</p>
                      <p className="font-bold text-emerald-700 dark:text-emerald-400">
                        {formatKES(loan.amountRepaidKES)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Balance</p>
                      <p className="font-bold text-foreground">{formatKES(loan.outstandingKES)}</p>
                    </div>
                  </div>
                </Link>
              ))
            )}

            {transactions.length > 0 && (
              <div className="pt-3 border-t border-border space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Recent activity
                </p>
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-border/50 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{tx.note}</p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {tx.reference} | {formatDateShort(tx.createdAt)}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums shrink-0">
                      {formatKES(tx.amountKES)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "business" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Business name" value={borrower.businessName} />
              <Field label="Business location" value={borrower.businessLocation} />
              <Field label="Occupation" value={borrower.occupation} />
              <Field label="Employer" value={borrower.employerName} />
              <Field label="HR contact" value={borrower.hrContact} />
              <Field
                label="Monthly income / salary"
                value={borrower.monthlyIncome ? formatKES(borrower.monthlyIncome) : "Not provided"}
              />
              <Field label="Area of residence" value={borrower.areaOfResidence} />
              <Field label="Landmark note" value={borrower.landmarkNote} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Thumb label="Business photo" url={borrower.businessPhotoUrl} />
              <Thumb label="Payslip" url={borrower.payslipUrl} />
            </div>
          </div>
        )}

        {tab === "kin" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Next of kin name" value={borrower.nextOfKinName} />
              <Field
                label="Next of kin phone"
                value={borrower.nextOfKinPhone ? formatLocalPhone(borrower.nextOfKinPhone) : undefined}
              />
              <Field label="Relationship" value={borrower.nextOfKinRelationship} />
              <Field label="Emergency contact" value={borrower.emergencyContactName} />
              <Field
                label="Emergency phone"
                value={
                  borrower.emergencyContactPhone
                    ? formatLocalPhone(borrower.emergencyContactPhone)
                    : undefined
                }
              />
              <Field
                label="Alternative phones"
                value={borrower.altPhones?.length ? borrower.altPhones.join(", ") : undefined}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Thumb label="Next of kin photo" url={borrower.nextOfKinPhotoUrl} />
              <Thumb label="Next of kin ID front" url={borrower.nextOfKinIdFrontUrl} />
              <Thumb label="Next of kin ID back" url={borrower.nextOfKinIdBackUrl} />
            </div>
          </div>
        )}

        {tab === "notes" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Date of birth" value={borrower.dateOfBirth} />
              <Field label="Country" value={borrower.country || "Kenya"} />
              <Field
                label="Registration fee"
                value={
                  borrower.registrationFeeKES !== undefined
                    ? formatKES(borrower.registrationFeeKES)
                    : "KES 200"
                }
              />
              <Field label="KYC status" value={borrower.kycStatus} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Thumb label="Borrower photo" url={borrower.borrowerPhotoUrl} />
              <Thumb label="National ID attachment" url={borrower.nationalIdAttachmentUrl} />
            </div>
            <div className="rounded-xl bg-muted/40 border border-border p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Field notes</p>
              <p className="text-xs text-foreground mt-1 leading-relaxed">
                {borrower.notes || "No field notes recorded yet."}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
