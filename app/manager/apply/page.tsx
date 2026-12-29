import React, { Suspense } from "react"
import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { LoanWizardClient } from "@/components/starvalue/loan-wizard-client"

export const dynamic = "force-dynamic"

export default async function ManagerApplyLoanPage() {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  return (
    <Suspense fallback={null}>
      <LoanWizardClient user={user} branchName={getBranchName(user.branchId)} />
    </Suspense>
  )
}
