import { requirePageRole } from "@/lib/starvalue/auth"
import { getBranchName } from "@/lib/starvalue/data"
import { BorrowerProfileView } from "@/components/starvalue/borrower-profile-view"

export const dynamic = "force-dynamic"

export default async function ManagerBorrowerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { user } = await requirePageRole(["loan_manager", "admin"])
  const { id } = await params
  return (
    <BorrowerProfileView
      user={user}
      branchName={getBranchName(user.branchId)}
      borrowerId={id}
    />
  )
}
