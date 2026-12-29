import type React from "react"
import { requirePageRole } from "@/lib/starvalue/auth"

export const dynamic = "force-dynamic"

export default async function BorrowerLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole(["borrower"])
  return <>{children}</>
}
