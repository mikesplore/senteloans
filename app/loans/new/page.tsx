import { redirect } from "next/navigation"
import { getServerAuth } from "@/lib/starvalue/auth"

export const dynamic = "force-dynamic"

export default async function LegacyLoansNewRedirect() {
  const auth = await getServerAuth()
  if (!auth) redirect("/")
  if (auth.user.role === "borrower") redirect("/borrower/apply")
  if (auth.user.role === "loan_manager") redirect("/manager/loans")
  redirect("/admin/loans")
}
