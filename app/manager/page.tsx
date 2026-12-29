import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { ManagerDeskClient } from "@/components/starvalue/manager-desk-client"

export const dynamic = "force-dynamic"

export default async function ManagerPage() {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  return <ManagerDeskClient user={user} branchName={getBranchName(user.branchId)} />
}
