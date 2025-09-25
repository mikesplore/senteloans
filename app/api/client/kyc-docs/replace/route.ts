import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"

const DOC_TYPES = ["passport_photo", "national_id_front", "national_id_back"] as const

type DocType = (typeof DOC_TYPES)[number]

// POST /api/client/kyc-docs/replace
// Body: { docType, url }
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const payload = (await req.json().catch(() => ({}))) as { docType?: string; url?: string }
    const docType = payload.docType as DocType | undefined
    const url = typeof payload.url === "string" ? payload.url.trim() : ""

    if (!docType || !DOC_TYPES.includes(docType)) return NextResponse.json({ error: "invalid_doc_type" }, { status: 400 })
    if (!url) return NextResponse.json({ error: "url_required" }, { status: 400 })

    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const admin = createServiceClient()
    const insert = {
      institution_id: client.institution_id,
      client_id: client.id,
      doc_type: docType,
      url,
      status: "pending_review",
    }

    const { data: row, error: insErr } = await admin
      .from("senteloans_client_kyc_docs")
      .insert(insert)
      .select("id, created_at")
      .maybeSingle()

    if (insErr) return NextResponse.json({ error: insErr.message }, { status: 400 })

    await auditLogger
      .logInsert(
        "senteloans_client_kyc_docs",
        row?.id || "",
        insert,
        client.institution_id,
        user.id,
      )
      .catch(() => null)

    return NextResponse.json({ ok: true, pendingId: row?.id })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
