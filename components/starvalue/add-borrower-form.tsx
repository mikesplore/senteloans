"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, UserPlus } from "lucide-react"
import { toast } from "sonner"
import type { Branch, PublicUser } from "@/lib/starvalue/types"
import { AppShell } from "./app-shell"
import { AddBorrowerSections, type AddBorrowerFormState } from "./add-borrower-sections"

export function AddBorrowerForm({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const router = useRouter()
  const [branches, setBranches] = useState<Branch[]>([])
  const [managers, setManagers] = useState<Array<{ id: string; name: string; branchId: string | null }>>([])
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState<AddBorrowerFormState>({
    firstName: "",
    surname: "",
    nationalId: "",
    dateOfBirth: "",
    phone: "",
    email: "",
    country: "Kenya",
    county: "Nairobi",
    location: "",
    areaOfResidence: "",
    landmarkNote: "",
    gps: null,
    altPhones: "",
    branchId: user.branchId || "",
    assignedManagerId: user.role === "loan_manager" ? user.id : "",
    registrationFeeKES: "200",
    businessName: "",
    businessLocation: "",
    businessPhotoUrl: "",
    employerName: "",
    hrContact: "",
    monthlyIncome: "",
    payslipUrl: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    nextOfKinName: "",
    nextOfKinPhone: "",
    nextOfKinRelationship: "",
    nextOfKinPhotoUrl: "",
    nextOfKinIdFrontUrl: "",
    nextOfKinIdBackUrl: "",
    borrowerPhotoUrl: "",
    nationalIdAttachmentUrl: "",
    notes: "",
  })

  useEffect(() => {
    fetch("/api/sv/users?role=borrower", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json) return
        setBranches(json.branches || [])
        const mgrs = json.managers || []
        setManagers(mgrs)
        if (user.role === "admin" && !form.assignedManagerId && mgrs.length > 0) {
          setForm((prev) => ({ ...prev, assignedManagerId: mgrs[0].id }))
        }
      })
      .catch(() => {
        // Ignore non-blocking preload errors
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.role])

  const setField = <K extends keyof AddBorrowerFormState>(
    key: K,
    value: AddBorrowerFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.firstName.trim() || !form.surname.trim()) {
      toast.error("First name and surname are required.")
      return
    }
    if (!form.phone.trim()) {
      toast.error("Primary phone number is required.")
      return
    }

    setSubmitting(true)
    try {
      const altPhones = form.altPhones
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean)

      const res = await fetch("/api/sv/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "StarValue" },
        body: JSON.stringify({
          role: "borrower",
          firstName: form.firstName.trim(),
          surname: form.surname.trim(),
          name: `${form.firstName.trim()} ${form.surname.trim()}`,
          nationalId: form.nationalId.trim(),
          dateOfBirth: form.dateOfBirth || undefined,
          phone: form.phone.trim(),
          email: form.email.trim() || "",
          country: form.country.trim() || "Kenya",
          county: form.county,
          location: form.location.trim() || undefined,
          areaOfResidence: form.areaOfResidence.trim() || undefined,
          landmarkNote: form.landmarkNote.trim() || undefined,
          gps: form.gps,
          altPhones: altPhones.length > 0 ? altPhones : undefined,
          branchId: form.branchId || null,
          assignedManagerId: form.assignedManagerId || undefined,
          registrationFeeKES: Number(form.registrationFeeKES) || 0,
          businessName: form.businessName.trim() || undefined,
          businessLocation: form.businessLocation.trim() || undefined,
          businessPhotoUrl: form.businessPhotoUrl || undefined,
          employerName: form.employerName.trim() || undefined,
          hrContact: form.hrContact.trim() || undefined,
          monthlyIncome: form.monthlyIncome ? Number(form.monthlyIncome) : undefined,
          payslipUrl: form.payslipUrl || undefined,
          emergencyContactName: form.emergencyContactName.trim() || undefined,
          emergencyContactPhone: form.emergencyContactPhone.trim() || undefined,
          nextOfKinName: form.nextOfKinName.trim() || undefined,
          nextOfKinPhone: form.nextOfKinPhone.trim() || undefined,
          nextOfKinRelationship: form.nextOfKinRelationship.trim() || undefined,
          nextOfKinPhotoUrl: form.nextOfKinPhotoUrl || undefined,
          nextOfKinIdFrontUrl: form.nextOfKinIdFrontUrl || undefined,
          nextOfKinIdBackUrl: form.nextOfKinIdBackUrl || undefined,
          borrowerPhotoUrl: form.borrowerPhotoUrl || undefined,
          nationalIdAttachmentUrl: form.nationalIdAttachmentUrl || undefined,
          notes: form.notes.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not create borrower profile.")
        return
      }
      toast.success(`Borrower ${data.user.name} added.`)
      router.push(`/manager/borrowers/${data.user.id}`)
    } catch {
      toast.error("Network error while saving borrower.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell user={user} branchName={branchName}>
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-4 pb-8">
        <div className="flex items-center gap-2.5">
          <Link
            href="/manager/borrowers/search"
            aria-label="Back to borrowers"
            className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold text-foreground leading-tight">
              Add borrower
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Borrowers are stored as phone-contactable client profiles.
            </p>
          </div>
        </div>

        <AddBorrowerSections
          form={form}
          setField={setField}
          branches={branches}
          managers={managers}
          isAdmin={user.role === "admin"}
        />

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Link
            href="/manager/borrowers/search"
            className="h-12 px-5 rounded-2xl border border-border bg-card hover:bg-muted text-sm font-semibold text-foreground flex items-center justify-center sm:w-auto"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 h-12 rounded-2xl bg-[#0E4D45] hover:bg-[#0b3d37] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            <span>{submitting ? "Saving borrower..." : "Save borrower profile"}</span>
          </button>
        </div>
      </form>
    </AppShell>
  )
}
