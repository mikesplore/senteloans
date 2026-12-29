import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(_req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const clientId = params.id
    if (!clientId) return NextResponse.json({ error: "missing_client_id" }, { status: 400 })

    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id, role")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (appUserErr || !appUser) return NextResponse.json({ error: "forbidden" }, { status: 403 })

    const { data: target, error: targetErr } = await svc
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("id", clientId)
      .maybeSingle()
    if (targetErr || !target) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    const isSystemAdmin = (appUser as any).role === "system_admin"
    if (!isSystemAdmin && target.institution_id !== appUser.institution_id)
      return NextResponse.json({ error: "forbidden" }, { status: 403 })

    const { data: rows, error: rowsErr } = await svc
      .from("senteloans_client_kyc_docs")
      .select("id, doc_type, url, status, rejection_reason, created_at")
      .eq("client_id", clientId)
      .eq("status", "pending_review")
      .order("created_at", { ascending: false })

    if (rowsErr) return NextResponse.json({ error: rowsErr.message }, { status: 400 })

    return NextResponse.json({ ok: true, pending: rows || [] })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
