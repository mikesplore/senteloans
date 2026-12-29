"use client"

import React from "react"
import type { Branch } from "@/lib/starvalue/types"
import { KENYAN_COUNTIES } from "@/lib/starvalue/format"
import { GpsCaptureCard } from "./gps-capture-card"
import type { AddBorrowerFormState } from "./add-borrower-sections"

const inputCls =
  "w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
const labelCls = "block text-xs font-semibold text-foreground mb-1"

export function AddBorrowerPersonalSections({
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
    <>
      <section className="rounded-2xl bg-card border border-border p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          1. Personal and location
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>First name *</label>
            <input
              required
              value={form.firstName}
              onChange={(e) => setField("firstName", e.target.value)}
              placeholder="e.g. Grace"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Surname *</label>
            <input
              required
              value={form.surname}
              onChange={(e) => setField("surname", e.target.value)}
              placeholder="e.g. Wanjiku"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>National ID *</label>
            <input
              required
              value={form.nationalId}
              onChange={(e) => setField("nationalId", e.target.value)}
              placeholder="e.g. 28918457"
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Date of birth</label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setField("dateOfBirth", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Primary phone *</label>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
              placeholder="0712 345 678"
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              placeholder="Optional for contact only"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Country</label>
            <input
              value={form.country}
              onChange={(e) => setField("country", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>County</label>
            <select
              value={form.county}
              onChange={(e) => setField("county", e.target.value)}
              className={inputCls}
            >
              {KENYAN_COUNTIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Location / Town</label>
            <input
              value={form.location}
              onChange={(e) => setField("location", e.target.value)}
              placeholder="e.g. Gikomba"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Area of residence</label>
            <input
              value={form.areaOfResidence}
              onChange={(e) => setField("areaOfResidence", e.target.value)}
              placeholder="e.g. Eastleigh Section 2"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Alternative phones (comma separated)</label>
            <input
              value={form.altPhones}
              onChange={(e) => setField("altPhones", e.target.value)}
              placeholder="e.g. 0722 000 111, 0733 222 333"
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>

        <GpsCaptureCard
          title="Borrower GPS location"
          description="Pin the borrower residence or primary business spot."
          buttonLabel="Capture GPS"
          value={form.gps}
          onChange={(pt) => setField("gps", pt)}
          landmark={form.landmarkNote}
          onLandmarkChange={(val) => setField("landmarkNote", val)}
        />
      </section>

      <section className="rounded-2xl bg-card border border-border p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#0E4D45] dark:text-emerald-300">
          2. Assignment and fee
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className={labelCls}>Branch</label>
            <select
              value={form.branchId}
              disabled={!isAdmin}
              onChange={(e) => setField("branchId", e.target.value)}
              className={`${inputCls} disabled:opacity-70`}
            >
              <option value="">Unassigned Branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Loan Officer</label>
            <select
              value={form.assignedManagerId}
              disabled={!isAdmin}
              onChange={(e) => setField("assignedManagerId", e.target.value)}
              className={`${inputCls} disabled:opacity-70`}
            >
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Registration fee (KES)</label>
            <input
              type="number"
              min="0"
              value={form.registrationFeeKES}
              onChange={(e) => setField("registrationFeeKES", e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>
      </section>
    </>
  )
}
