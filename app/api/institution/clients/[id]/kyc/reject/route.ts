import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"
import { notificationService } from "@/lib/notifications/notification-service"
import { NotificationTemplates } from "@/lib/notifications/notification-types"

export async function POST(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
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

    const body = (await req.json().catch(() => ({}))) as { pendingId?: string; reason?: string }
    const pendingId = body?.pendingId?.trim()
    const reason = (body?.reason || "").toString().trim().slice(0, 500)
    if (!pendingId) return NextResponse.json({ error: "missing_pending_id" }, { status: 400 })

    const svc = createServiceClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id, role")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (appUserErr || !appUser) return NextResponse.json({ error: "forbidden" }, { status: 403 })

    const { data: targetClient, error: tErr } = await svc
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("id", clientId)
      .maybeSingle()
    if (tErr || !targetClient) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    const isSystemAdmin = (appUser as any).role === "system_admin"
    if (!isSystemAdmin && targetClient.institution_id !== appUser.institution_id)
      return NextResponse.json({ error: "forbidden" }, { status: 403 })

    const { data: pending, error: pErr } = await svc
      .from("senteloans_client_kyc_docs")
      .select("id, institution_id, client_id, doc_type, url, status, rejection_reason")
      .eq("id", pendingId)
      .maybeSingle()
    if (pErr || !pending) return NextResponse.json({ error: "pending_not_found" }, { status: 404 })
    if (pending.client_id !== clientId || (!isSystemAdmin && pending.institution_id !== appUser.institution_id))
      return NextResponse.json({ error: "forbidden" }, { status: 403 })
    if (pending.status !== "pending_review") return NextResponse.json({ error: "not_pending" }, { status: 400 })

    const oldValues = { status: pending.status, rejection_reason: pending.rejection_reason }

    const { error: updErr } = await svc
      .from("senteloans_client_kyc_docs")
      .update({ status: "rejected", rejection_reason: reason || null, reviewed_by: appUser.id, reviewed_at: new Date().toISOString() })
      .eq("id", pendingId)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    await auditLogger
      .logUpdate(
        "senteloans_client_kyc_docs",
        pendingId,
        oldValues,
        { status: "rejected", rejection_reason: reason || null },
        appUser.institution_id,
        appUser.id,
      )
      .catch(() => null)

    // Send notification to client
    const notifTemplate = NotificationTemplates.kycRejected(pending.doc_type, reason || 'Document did not meet requirements')
    await notificationService.create({
      institutionId: appUser.institution_id,
      recipientType: 'client',
      recipientId: clientId,
      type: 'kyc_rejected',
      title: notifTemplate.title,
      message: notifTemplate.message,
      actionUrl: notifTemplate.actionUrl,
      metadata: { doc_type: pending.doc_type, reason: reason || '' },
    }).catch((e) => console.error('Failed to create KYC rejected notification:', e))

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
