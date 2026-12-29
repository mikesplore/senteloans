import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerSearchClient } from "@/components/starvalue/borrower-search-client"

export const dynamic = "force-dynamic"

export default async function ManagerBorrowersSearchPage() {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  return <BorrowerSearchClient user={user} branchName={getBranchName(user.branchId)} />
}
