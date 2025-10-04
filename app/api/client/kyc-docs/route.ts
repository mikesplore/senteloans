import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"
import { notificationService } from "@/lib/notifications/notification-service"
import { NotificationTemplates } from "@/lib/notifications/notification-types"

const DOC_TYPES = ["passport_photo", "national_id_front", "national_id_back"] as const

type DocType = (typeof DOC_TYPES)[number]

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select(
        [
          "id",
          "institution_id",
          "kyc_status",
          "passport_photo",
          "national_id_front",
          "national_id_back",
          "updated_at",
        ].join(", ")
      )
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    // Fetch latest pending and last rejection per doc type
    const { data: kycDocs, error: docsErr } = await supabase
      .from("senteloans_client_kyc_docs")
      .select("id, doc_type, url, status, rejection_reason, created_at, reviewed_at")
      .eq("client_id", (client as any).id)
      .order("created_at", { ascending: false })

    if (docsErr) return NextResponse.json({ error: docsErr.message }, { status: 400 })

    const clientRow: any = client
    const result: Record<DocType, any> = {
      passport_photo: {
        current_verified: clientRow.passport_photo ? { url: clientRow.passport_photo, verified_at: clientRow.updated_at } : null,
        pending: null,
        last_rejection: null,
      },
      national_id_front: {
        current_verified: clientRow.national_id_front ? { url: clientRow.national_id_front, verified_at: clientRow.updated_at } : null,
        pending: null,
        last_rejection: null,
      },
      national_id_back: {
        current_verified: clientRow.national_id_back ? { url: clientRow.national_id_back, verified_at: clientRow.updated_at } : null,
        pending: null,
        last_rejection: null,
      },
    }

    if (Array.isArray(kycDocs)) {
      for (const t of DOC_TYPES) {
        const byType = kycDocs.filter((d: any) => d.doc_type === t)
        const pending = byType.find((d: any) => d.status === "pending_review")
        const lastRejected = byType.find((d: any) => d.status === "rejected")
        if (pending) result[t].pending = { id: pending.id, url: pending.url, submitted_at: pending.created_at }
        if (lastRejected) result[t].last_rejection = { reason: lastRejected.rejection_reason, date: lastRejected.reviewed_at || lastRejected.created_at }
      }
    }

    return NextResponse.json({ ok: true, kycStatus: clientRow.kyc_status, docs: result })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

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

    // Resolve client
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

    // Audit insert
    await auditLogger
      .logInsert(
        "senteloans_client_kyc_docs",
        row?.id || "",
        insert,
        client.institution_id,
        user.id,
      )
      .catch(() => null)

    // Notify institution admins about pending KYC review
    const { data: clientInfo, error: clientInfoErr } = await admin
      .from("senteloans_clients")
      .select("full_name")
      .eq("id", client.id)
      .maybeSingle()
    
    if (clientInfoErr) {
      console.error('[KYC] Failed to fetch client info for notification:', clientInfoErr)
    }
    
    // Get institution admins to notify
    const { data: admins, error: adminsErr } = await admin
      .from("senteloans_users")
      .select("id")
      .eq("institution_id", client.institution_id)
      .in("role", ["institution_admin", "manager", "loan_officer"])
    
    if (adminsErr) {
      console.error('[KYC] Failed to fetch admins for notification:', adminsErr)
    }
    
    console.log(`[KYC] Found ${admins?.length || 0} admins to notify for institution ${client.institution_id}`)
    
    if (admins && admins.length > 0 && clientInfo) {
      const notifTemplate = NotificationTemplates.pendingKycReview(
        clientInfo.full_name,
        docType,
        client.id
      )
      
      // Create notification for each admin
      const adminNotifications = admins.map(admin => ({
        institutionId: client.institution_id,
        recipientType: 'institution_user' as const,
        recipientId: admin.id,
        type: 'pending_kyc_review' as const,
        title: notifTemplate.title,
        message: notifTemplate.message,
        actionUrl: notifTemplate.actionUrl,
        metadata: { client_id: client.id, client_name: clientInfo.full_name, doc_type: docType },
      }))
      
      console.log(`[KYC] Creating ${adminNotifications.length} notifications for admins`)
      const result = await notificationService.createBulk(adminNotifications)
      if (!result.ok) {
        console.error('[KYC] Failed to create KYC pending notifications:', result.error)
      } else {
        console.log(`[KYC] Successfully created ${result.count} notifications`)
      }
    } else {
      console.log('[KYC] Skipping notifications - admins:', admins?.length, 'clientInfo:', !!clientInfo)
    }

    return NextResponse.json({ ok: true, pendingId: row?.id })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
