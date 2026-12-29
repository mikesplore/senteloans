import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { AdminSettingsClient } from "@/components/starvalue/admin-settings-client"

export const dynamic = "force-dynamic"

export default async function AdminSettingsPage() {
  const { user } = await requirePageRole(["admin"])
  return <AdminSettingsClient user={user} branchName={getBranchName(user.branchId)} />
}
