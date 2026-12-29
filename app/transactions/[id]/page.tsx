import { redirect } from "next/navigation"
import { getServerAuth } from "@/lib/starvalue/auth"

export const dynamic = "force-dynamic"

export default async function LegacyTransactionDetailRedirect() {
  const auth = await getServerAuth()
  if (!auth) redirect("/")
  if (auth.user.role === "borrower") redirect("/borrower/transactions")
  if (auth.user.role === "loan_manager") redirect("/manager/collections")
  redirect("/admin/loans")
}
