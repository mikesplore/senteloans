import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { LoansWorkspaceClient } from "@/components/starvalue/loans-workspace-client"

export const dynamic = "force-dynamic"

export default async function ManagerLoansPage() {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  return (
    <LoansWorkspaceClient
      user={user}
      branchName={getBranchName(user.branchId)}
      title="My Loan Book"
      subtitle="Approve applications, disburse via M-Pesa B2C, and collect active installments."
    />
  )
}
