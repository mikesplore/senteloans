import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { AdminRankingsClient } from "@/components/starvalue/admin-rankings-client"

export const dynamic = "force-dynamic"

export default async function AdminRankingsPage() {
  const { user } = await requirePageRole(["admin"])
  return <AdminRankingsClient user={user} branchName={getBranchName(user.branchId)} />
}
