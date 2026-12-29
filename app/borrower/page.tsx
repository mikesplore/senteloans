import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerHomeClient } from "@/components/starvalue/borrower-home-client"

export const dynamic = "force-dynamic"

export default async function BorrowerPage() {
  const { user } = await requirePageRole(["borrower"])
  return <BorrowerHomeClient user={user} branchName={getBranchName(user.branchId)} />
}
