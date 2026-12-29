import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerProfileClient } from "@/components/starvalue/borrower-profile-client"

export const dynamic = "force-dynamic"

export default async function BorrowerProfilePage() {
  const { user } = await requirePageRole(["borrower"])
  return <BorrowerProfileClient user={user} branchName={getBranchName(user.branchId)} />
}
