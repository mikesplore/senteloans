import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"

// POST /api/client/kyc-docs/cancel { pendingId }
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const body = (await req.json().catch(() => ({}))) as { pendingId?: string }
    const pendingId = body?.pendingId?.trim()
    if (!pendingId) return NextResponse.json({ error: "missing_pending_id" }, { status: 400 })

    const svc = createServiceClient()

    // Validate that the pending row belongs to the current client
    const { data: client, error: clientErr } = await svc
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr || !client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const { data: row, error: rowErr } = await svc
      .from("senteloans_client_kyc_docs")
      .select("id, client_id, institution_id, status")
      .eq("id", pendingId)
      .maybeSingle()
    if (rowErr || !row) return NextResponse.json({ error: "pending_not_found" }, { status: 404 })
    if (row.client_id !== client.id) return NextResponse.json({ error: "forbidden" }, { status: 403 })
    if (row.status !== "pending_review") return NextResponse.json({ error: "not_pending" }, { status: 400 })

    const { error: updErr } = await svc
      .from("senteloans_client_kyc_docs")
      .update({ status: "rejected", rejection_reason: "cancelled_by_client" })
      .eq("id", pendingId)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    await auditLogger
      .logUpdate(
        "senteloans_client_kyc_docs",
        pendingId,
        { status: "pending_review" },
        { status: "rejected", rejection_reason: "cancelled_by_client" },
        client.institution_id,
        user.id,
      )
      .catch(() => null)

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
