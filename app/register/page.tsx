import { redirect } from "next/navigation"
import { getServerAuth } from "@/lib/starvalue/auth"
import { getRoleHomePath } from "@/lib/starvalue/format"
import { LoginScreen } from "@/components/starvalue/login-screen"

export const dynamic = "force-dynamic"

export default async function RegisterPage() {
  const auth = await getServerAuth()
  if (auth) {
    redirect(getRoleHomePath(auth.user.role))
  }
  return <LoginScreen initialMode="register" />
}
