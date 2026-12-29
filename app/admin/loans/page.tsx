import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { LoansWorkspaceClient } from "@/components/starvalue/loans-workspace-client"

export const dynamic = "force-dynamic"

export default async function AdminLoansPage() {
  const { user } = await requirePageRole(["admin"])
  return (
    <LoansWorkspaceClient
      user={user}
      branchName={getBranchName(user.branchId)}
      title="All Loans"
      subtitle="Review applications, authorize M-Pesa B2C disbursements, and track branch repayments."
    />
  )
}
