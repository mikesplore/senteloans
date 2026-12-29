"use client"

import React from "react"
import type { Branch, GpsPoint } from "@/lib/starvalue/types"
import { MediaCaptureField } from "./media-capture-field"
import { AddBorrowerPersonalSections } from "./add-borrower-personal"

export interface AddBorrowerFormState {
  firstName: string
  surname: string
  nationalId: string
  dateOfBirth: string
  phone: string
  email: string
  country: string
  county: string
  location: string
  areaOfResidence: string
  landmarkNote: string
  gps: GpsPoint | null
  altPhones: string
  branchId: string
  assignedManagerId: string
  registrationFeeKES: string
  businessName: string
  businessLocation: string
  businessPhotoUrl: string
  employerName: string
  hrContact: string
  monthlyIncome: string
  payslipUrl: string
  emergencyContactName: string
  emergencyContactPhone: string
  nextOfKinName: string
  nextOfKinPhone: string
  nextOfKinRelationship: string
  nextOfKinPhotoUrl: string
  nextOfKinIdFrontUrl: string
  nextOfKinIdBackUrl: string
  borrowerPhotoUrl: string
  nationalIdAttachmentUrl: string
  notes: string
}

const inputCls =
  "w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
const labelCls = "block text-xs font-semibold text-foreground mb-1"

export function AddBorrowerSections({
  form,
  setField,
  branches,
  managers,
  isAdmin,
}: {
  form: AddBorrowerFormState
  setField: <K extends keyof AddBorrowerFormState>(k: K, v: AddBorrowerFormState[K]) => void
  branches: Branch[]
  managers: Array<{ id: string; name: string; branchId: string | null }>
  isAdmin: boolean
}) {
  return (
    <div className="space-y-4">
      <AddBorrowerPersonalSections
        form={form}
        setField={setField}
        branches={branches}
        managers={managers}
        isAdmin={isAdmin}
      />

      <section className="rounded-2xl bg-card border border-border p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          3. Business and employment
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Business name</label>
            <input
              value={form.businessName}
              onChange={(e) => setField("businessName", e.target.value)}
              placeholder="e.g. Wanjiku Hardware Shop"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Business location</label>
            <input
              value={form.businessLocation}
              onChange={(e) => setField("businessLocation", e.target.value)}
              placeholder="e.g. Gikomba Market Stall 14"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Employer</label>
            <input
              value={form.employerName}
              onChange={(e) => setField("employerName", e.target.value)}
              placeholder="Optional if salaried"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>HR contact</label>
            <input
              value={form.hrContact}
              onChange={(e) => setField("hrContact", e.target.value)}
              placeholder="Name or phone"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Monthly salary / income (KES)</label>
            <input
              type="number"
              min="0"
              value={form.monthlyIncome}
              onChange={(e) => setField("monthlyIncome", e.target.value)}
              placeholder="e.g. 45000"
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MediaCaptureField
            label="Business photo"
            value={form.businessPhotoUrl}
            onChange={(val) => setField("businessPhotoUrl", val)}
          />
          <MediaCaptureField
            label="Payslip upload"
            value={form.payslipUrl}
            onChange={(val) => setField("payslipUrl", val)}
            allowPdf
            hint="Accepts image or PDF up to 3 MB."
          />
        </div>
      </section>

      <section className="rounded-2xl bg-card border border-border p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          4. Verification and next of kin
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Emergency contact name</label>
            <input
              value={form.emergencyContactName}
              onChange={(e) => setField("emergencyContactName", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Emergency contact phone</label>
            <input
              type="tel"
              value={form.emergencyContactPhone}
              onChange={(e) => setField("emergencyContactPhone", e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Next of kin name</label>
            <input
              value={form.nextOfKinName}
              onChange={(e) => setField("nextOfKinName", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Next of kin phone</label>
            <input
              type="tel"
              value={form.nextOfKinPhone}
              onChange={(e) => setField("nextOfKinPhone", e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Next of kin relationship</label>
            <input
              value={form.nextOfKinRelationship}
              onChange={(e) => setField("nextOfKinRelationship", e.target.value)}
              placeholder="e.g. Spouse, Sibling, Parent"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MediaCaptureField
            label="Next of kin photo"
            value={form.nextOfKinPhotoUrl}
            onChange={(val) => setField("nextOfKinPhotoUrl", val)}
          />
          <MediaCaptureField
            label="Next of kin ID front"
            value={form.nextOfKinIdFrontUrl}
            onChange={(val) => setField("nextOfKinIdFrontUrl", val)}
          />
          <MediaCaptureField
            label="Next of kin ID back"
            value={form.nextOfKinIdBackUrl}
            onChange={(val) => setField("nextOfKinIdBackUrl", val)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
          <MediaCaptureField
            label="Borrower photo"
            value={form.borrowerPhotoUrl}
            onChange={(val) => setField("borrowerPhotoUrl", val)}
          />
          <MediaCaptureField
            label="National ID attachment"
            value={form.nationalIdAttachmentUrl}
            onChange={(val) => setField("nationalIdAttachmentUrl", val)}
            allowPdf
          />
        </div>

        <div>
          <label className={labelCls}>Notes</label>
          <textarea
            rows={3}
            maxLength={1000}
            value={form.notes}
            onChange={(e) => setField("notes", e.target.value)}
            placeholder="Any additional field verification notes"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
          />
        </div>
      </section>
    </div>
  )
}
