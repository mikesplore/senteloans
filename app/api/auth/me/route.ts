import { NextResponse } from "next/server"
import { getServerAuth } from "@/lib/starvalue/auth"
import { findUserById, getStore } from "@/lib/starvalue/data"

export async function GET() {
  const auth = await getServerAuth()
  if (!auth) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  const store = getStore()
  const branch = store.branches.find((b) => b.id === auth.user.branchId)
  const manager = auth.user.assignedManagerId
    ? findUserById(auth.user.assignedManagerId)
    : undefined

  return NextResponse.json({
    user: auth.user,
    branch: branch || null,
    manager: manager
      ? { id: manager.id, name: manager.name, phone: manager.phone, email: manager.email }
      : null,
  })
}
