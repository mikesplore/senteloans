import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

type AdminGate = { error: NextResponse } | { svc: ReturnType<typeof createServiceClient> }

async function ensureSystemAdmin(): Promise<AdminGate> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  const svc = createServiceClient()
  const { data: systemUser } = await svc
    .from("senteloans_users")
    .select("id, role, supabase_user_id")
    .eq("supabase_user_id", user.id)
    .single()
  if (!systemUser || systemUser.role !== "system_admin") return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  return { svc }
}

export async function PATCH(req: Request, { params: paramsP }: { params: Promise<{ id: string; userId: string }> }) {
  const params = await paramsP
  try {
    const gate = await ensureSystemAdmin()
    if ("error" in gate) return gate.error
    const svc = gate.svc

    const body = await req.json()
    const update: Record<string, any> = {}
    if (typeof body.full_name === "string") update.full_name = body.full_name
    if (typeof body.phone_number === "string") update.phone_number = body.phone_number
    if (typeof body.status === "string") update.status = body.status
    const newPassword: string | undefined = typeof body.new_password === "string" ? body.new_password : undefined

    if (Object.keys(update).length === 0 && !newPassword) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 })
    }

    const { error } = await svc
      .from("senteloans_users")
      .update(update)
      .eq("id", params.userId)
      .eq("institution_id", params.id)
      .eq("role", "institution_admin")

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // If a new password is provided, update the linked Supabase auth user
    if (newPassword && newPassword.length >= 8) {
      // load auth user id if needed
      const { data: appUser, error: loadErr } = await svc
        .from("senteloans_users")
        .select("supabase_user_id")
        .eq("id", params.userId)
        .eq("institution_id", params.id)
        .single()
      if (loadErr) return NextResponse.json({ error: loadErr.message }, { status: 400 })
      const authUserId = appUser?.supabase_user_id
      if (authUserId) {
        try {
          await (svc as any).auth.admin.updateUserById(authUserId, { password: newPassword })
        } catch (e: any) {
          return NextResponse.json({ error: e?.message || "Failed to update password" }, { status: 400 })
        }
      }
    }
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params: paramsP }: { params: Promise<{ id: string; userId: string }> }) {
  const params = await paramsP
  try {
    const gate = await ensureSystemAdmin()
    if ("error" in gate) return gate.error
    const svc = gate.svc

    // Load the user to get the supabase_user_id
    const { data: appUser, error: loadErr } = await svc
      .from("senteloans_users")
      .select("id, supabase_user_id")
      .eq("id", params.userId)
      .eq("institution_id", params.id)
      .eq("role", "institution_admin")
      .single()
    if (loadErr || !appUser) return NextResponse.json({ error: loadErr?.message || "User not found" }, { status: 404 })

    // Delete app user first
    const { error: delErr } = await svc
      .from("senteloans_users")
      .delete()
      .eq("id", params.userId)
      .eq("institution_id", params.id)
    if (delErr) return NextResponse.json({ error: delErr.message }, { status: 400 })

    // Attempt to delete auth user (best-effort)
    try {
      if (appUser.supabase_user_id) {
        await (svc as any).auth.admin.deleteUser(appUser.supabase_user_id)
      }
    } catch {
      // Ignore auth deletion errors; app row was already removed
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
