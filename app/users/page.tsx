import { redirect } from "next/navigation"
import { getServerAuth } from "@/lib/starvalue/auth"

export const dynamic = "force-dynamic"

export default async function LegacyUsersRedirect() {
  const auth = await getServerAuth()
  if (!auth) redirect("/")
  if (auth.user.role === "admin") redirect("/admin/users")
  if (auth.user.role === "loan_manager") redirect("/manager/borrowers")
  redirect("/borrower/profile")
}
