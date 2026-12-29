import { redirect } from "next/navigation"
import { getServerAuth } from "@/lib/starvalue/auth"
import { getRoleHomePath } from "@/lib/starvalue/format"

export const dynamic = "force-dynamic"

export default async function LegacyClientPortalRedirect() {
  const auth = await getServerAuth()
  if (!auth) redirect("/")
  redirect(getRoleHomePath(auth.user.role))
}
