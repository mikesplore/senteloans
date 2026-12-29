import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { AdminOverviewClient } from "@/components/starvalue/admin-overview-client"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const { user } = await requirePageRole(["admin"])
  return <AdminOverviewClient user={user} branchName={getBranchName(user.branchId)} />
}
