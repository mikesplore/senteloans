import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerLoansClient } from "@/components/starvalue/borrower-loans-client"

export const dynamic = "force-dynamic"

export default async function BorrowerLoansPage() {
  const { user } = await requirePageRole(["borrower"])
  return <BorrowerLoansClient user={user} branchName={getBranchName(user.branchId)} />
}
