import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerApplyClient } from "@/components/starvalue/borrower-apply-client"

export const dynamic = "force-dynamic"

export default async function BorrowerApplyPage() {
  const { user } = await requirePageRole(["borrower"])
  return <BorrowerApplyClient user={user} branchName={getBranchName(user.branchId)} />
}
