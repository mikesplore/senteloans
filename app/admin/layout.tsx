import type React from "react"
import { redirect } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"
import { createClient } from "@/lib/supabase/server"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()

  // Not authenticated: send to admin-login with redirect back
  if (!data.user) {
    redirect(`/admin-login?redirect=${encodeURIComponent("/admin")}`)
  }

  const role = (data.user.user_metadata as any)?.role || (data.user.app_metadata as any)?.role || null
  if (role && role !== "system_admin") {
    redirect(`/admin-login?reason=forbidden`)
  }

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
