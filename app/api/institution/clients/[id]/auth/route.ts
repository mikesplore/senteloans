import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

function isElevated(role?: string | null) {
  if (!role) return false
  // Allow institution_admin and manager to manage client login; extend as needed
  return role === "institution_admin" || role === "manager"
}

export async function POST(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_client_id" }, { status: 400 })

    const body = await req.json()
    const email = String(body?.email || "").trim().toLowerCase()
    let password = String(body?.password || "").trim()

    if (!email) return NextResponse.json({ error: "email_required" }, { status: 400 })
    if (!password) {
      // Generate a random strong password (16 chars)
      password = Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map((b) => (b % 36).toString(36))
        .join("")
    }

    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Resolve actor user and role
    const { data: actor, error: actorErr } = await supabase
      .from("senteloans_users")
      .select("id, institution_id, role")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (actorErr) return NextResponse.json({ error: actorErr.message }, { status: 400 })
    if (!actor) return NextResponse.json({ error: "user_not_linked" }, { status: 403 })
    if (!isElevated(String(actor.role))) return NextResponse.json({ error: "forbidden" }, { status: 403 })

    // Fetch client and validate institution
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id, supabase_user_id")
      .eq("id", id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    if (client.institution_id !== actor.institution_id)
      return NextResponse.json({ error: "cross_tenant_operation_forbidden" }, { status: 403 })
    
    const svc = createServiceClient()

    // If already linked, confirm email (and optionally reset password)
    if (client.supabase_user_id) {
      const updates: any = { email_confirm: true }
      if (password) updates.password = password
      const { error: updErr } = await (svc as any).auth.admin.updateUserById(client.supabase_user_id, updates)
      if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })
      return NextResponse.json({ ok: true, email, password })
    }

    // Create Supabase auth user using service role (confirm email in dev flow)
    const { data: created, error: createErr } = await (svc as any).auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { client_id: client.id, institution_id: actor.institution_id, role: "client" },
    })
    if (createErr || !created?.user) return NextResponse.json({ error: createErr?.message || "create_failed" }, { status: 400 })

    // Link to client
    const { error: linkErr } = await supabase
      .from("senteloans_clients")
      .update({ supabase_user_id: created.user.id })
      .eq("id", client.id)
    if (linkErr) return NextResponse.json({ error: linkErr.message }, { status: 400 })

    // Best-effort audit log (actor is an institution user)
    await supabase.from("senteloans_audit_logs").insert({
      institution_id: actor.institution_id,
      user_id: actor.id,
      table_name: "senteloans_clients",
      operation: "UPDATE",
      record_id: client.id,
      new_values: { supabase_user_id: created.user.id, login_enabled: true },
    })

    return NextResponse.json({ ok: true, email, password })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
