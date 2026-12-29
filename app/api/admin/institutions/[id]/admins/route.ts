import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(_req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const svc = createServiceClient()
  const { data: systemUser } = await svc
    .from("senteloans_users")
    .select("id, role, supabase_user_id")
    .eq("supabase_user_id", user.id)
    .single()
  if (!systemUser || systemUser.role !== "system_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { data, error } = await svc
    .from("senteloans_users")
    .select("id, full_name, email, phone_number, status, role, supabase_user_id, created_at")
    .eq("institution_id", params.id)
    .eq("role", "institution_admin")
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ admins: data })
}

export async function POST(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const body = await req.json()
    const { name, email, phone, password } = body || {}

    if (!name || !email || !password) {
      return NextResponse.json({ error: "name, email and password are required" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    // Ensure caller is system admin
    const { data: systemUser } = await svc
      .from("senteloans_users")
      .select("id, role, supabase_user_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (!systemUser || systemUser.role !== "system_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    // Create Supabase Auth user (fail if email already exists)
    let authUserId: string | null = null
    try {
      const { data: created, error: createErr } = await (svc as any).auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, phone },
      })
      if (createErr) {
        // If already exists, return 409
        if (createErr.message?.toLowerCase().includes("already") || createErr.status === 422) {
          return NextResponse.json({ error: "Auth email already exists" }, { status: 409 })
        }
        return NextResponse.json({ error: createErr.message }, { status: 400 })
      }
      authUserId = created.user?.id ?? null
    } catch (e: any) {
      return NextResponse.json({ error: e?.message || "Failed to create auth user" }, { status: 400 })
    }

    if (!authUserId) {
      return NextResponse.json({ error: "Failed to create auth user" }, { status: 400 })
    }

    // Insert app user row
    const { error: insertErr } = await svc.from("senteloans_users").insert({
      supabase_user_id: authUserId,
      institution_id: params.id,
      email,
      full_name: name,
      phone_number: phone,
      role: "institution_admin",
      status: "Active",
    })
    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true, user_id: authUserId })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
