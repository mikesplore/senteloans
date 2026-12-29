import type React from "react"
import { requirePageRole } from "@/lib/starvalue/auth"

export const dynamic = "force-dynamic"

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole(["loan_manager", "admin"])
  return <>{children}</>
}
