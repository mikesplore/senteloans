import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    // Check role and institution
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, role, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (appUserErr || !appUser) return NextResponse.json({ error: "forbidden" }, { status: 403 })

    // Parse optional clientId from query params
    const url = new URL(req.url)
    const clientId = url.searchParams.get("clientId")

    // Build query: filter by institution and optionally by clientId
    let query = svc
      .from("senteloans_client_kyc_docs")
      .select("id, client_id, institution_id, doc_type, url, created_at")
      .eq("status", "pending_review")
      .eq("institution_id", appUser.institution_id)
      .order("created_at", { ascending: false })
      .limit(500)

    if (clientId) {
      query = query.eq("client_id", clientId)
    }

    const { data: pendingDocs, error: docsErr } = await query
    if (docsErr) return NextResponse.json({ error: docsErr.message }, { status: 400 })

    const ids = Array.from(new Set((pendingDocs || []).map((d) => d.client_id)))
    let clientMap: Record<string, any> = {}
    if (ids.length > 0) {
      const { data: clients, error: cErr } = await svc
        .from("senteloans_clients")
        .select("id, client_number, full_name, institution_id")
        .in("id", ids)
      if (cErr) return NextResponse.json({ error: cErr.message }, { status: 400 })
      clientMap = Object.fromEntries((clients || []).map((c: any) => [c.id, c]))
    }

    const items = (pendingDocs || []).map((d: any) => ({
      pendingId: d.id,
      clientId: d.client_id,
      institutionId: d.institution_id,
      docType: d.doc_type,
      url: d.url,
      submittedAt: d.created_at,
      client: clientMap[d.client_id] || null,
    }))

    return NextResponse.json({ ok: true, items })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
