import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerTransactionsClient } from "@/components/starvalue/borrower-transactions-client"

export const dynamic = "force-dynamic"

export default async function BorrowerTransactionsPage() {
  const { user } = await requirePageRole(["borrower"])
  return <BorrowerTransactionsClient user={user} branchName={getBranchName(user.branchId)} />
}
