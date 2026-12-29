import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { AdminUsersClient } from "@/components/starvalue/admin-users-client"

export const dynamic = "force-dynamic"

export default async function AdminUsersPage() {
  const { user } = await requirePageRole(["admin"])
  return <AdminUsersClient user={user} branchName={getBranchName(user.branchId)} mode="admin" />
}
