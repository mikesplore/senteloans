import { redirect } from "next/navigation"
import { getServerAuth } from "@/lib/starvalue/auth"

export const dynamic = "force-dynamic"

export default async function LegacySettingsRedirect() {
  const auth = await getServerAuth()
  if (!auth) redirect("/")
  if (auth.user.role === "admin") redirect("/admin/settings")
  if (auth.user.role === "borrower") redirect("/borrower/profile")
  redirect("/manager")
}
