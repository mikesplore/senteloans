import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { AddBorrowerForm } from "@/components/starvalue/add-borrower-form"

export const dynamic = "force-dynamic"

export default async function ManagerNewBorrowerPage() {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  return <AddBorrowerForm user={user} branchName={getBranchName(user.branchId)} />
}
