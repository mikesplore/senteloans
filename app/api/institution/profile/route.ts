import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) return NextResponse.json({ error: error.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    const { data, error: userErr } = await svc
      .from("senteloans_users")
      .select("id, email, full_name, phone_number, role, institution_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (userErr || !data) return NextResponse.json({ error: "no_app_user" }, { status: 404 })

    return NextResponse.json({
      id: data.id,
      email: data.email,
      name: data.full_name,
      phone: data.phone_number,
      role: data.role,
      institutionId: data.institution_id,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) return NextResponse.json({ error: error.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = (await req.json()) as { name?: string; phone?: string }
    const updates: any = {}
    if (typeof body.name === "string" && body.name.trim().length >= 2) updates.full_name = body.name.trim()
    if (typeof body.phone === "string") updates.phone_number = body.phone.trim()
    if (Object.keys(updates).length === 0) return NextResponse.json({ error: "no_changes" }, { status: 400 })

    // Update using user-scoped client to respect RLS (users_self_update_policy)
    const { error: updErr } = await supabase
      .from("senteloans_users")
      .update(updates)
      .eq("supabase_user_id", user.id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
