import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { ManagerCollectionsClient } from "@/components/starvalue/manager-collections-client"

export const dynamic = "force-dynamic"

export default async function ManagerCollectionsPage() {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  return <ManagerCollectionsClient user={user} branchName={getBranchName(user.branchId)} />
}
