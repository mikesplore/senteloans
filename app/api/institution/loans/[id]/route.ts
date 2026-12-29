import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { notificationService } from "@/lib/notifications/notification-service"
import { NotificationTemplates } from "@/lib/notifications/notification-types"

// GET /api/institution/loans/[id]
export async function GET(_req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 })

    // Fetch loan (RLS ensures institution scoping)
    const { data: loanData, error: loanErr } = await supabase
      .from("senteloans_loans")
      .select(
        [
          "id",
          "institution_id",
          "client_id",
          "loan_product_id",
          "application_id",
          "principal_amount",
          "interest_rate",
          "tenure_months",
          "monthly_payment",
          "total_amount",
          "outstanding_balance",
          "status",
          "purpose",
          "collateral_description",
          "application_date",
          "approval_date",
          "disbursement_date",
          "maturity_date",
          "next_payment_date",
          "overdue_days",
          "created_by",
          "created_at",
          "updated_at",
        ].join(",")
      )
      .eq("id", id)
      .maybeSingle()
    if (loanErr) return NextResponse.json({ error: loanErr.message }, { status: 400 })
    if (!loanData) return NextResponse.json({ error: "not_found" }, { status: 404 })

    // Cast for ergonomic access without leaking types to the API surface
    const loan: any = loanData

    // Enrich: client and product
    let client_name = ""
    let client_number = ""
    if (loan.client_id) {
      const { data: client, error: clientErr } = await supabase
        .from("senteloans_clients")
        .select("id, full_name, client_number")
        .eq("id", loan.client_id)
        .maybeSingle()
      if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
      client_name = client?.full_name || ""
      client_number = client?.client_number || ""
    }

    let product_name = ""
    if (loan.loan_product_id) {
      const { data: product, error: prodErr } = await supabase
        .from("senteloans_loan_products")
        .select("id, product_name")
        .eq("id", loan.loan_product_id)
        .maybeSingle()
      if (prodErr) return NextResponse.json({ error: prodErr.message }, { status: 400 })
      product_name = product?.product_name || ""
    }

    // Guarantors
    const { data: guarantorsRows, error: guarsErr } = await supabase
      .from("senteloans_loan_guarantors")
      .select("id, guarantor_client_id, guaranteed_amount, status")
      .eq("loan_id", loan.id)
    if (guarsErr) return NextResponse.json({ error: guarsErr.message }, { status: 400 })

    let guarantors: Array<{ client_id: string; client_name: string; guaranteed_amount: number; status: string }> = []
    if ((guarantorsRows || []).length > 0) {
      const gIds = Array.from(new Set(guarantorsRows.map((g: any) => g.guarantor_client_id)))
      const { data: gClients, error: gClientsErr } = await supabase
        .from("senteloans_clients")
        .select("id, full_name")
        .in("id", gIds)
      if (gClientsErr) return NextResponse.json({ error: gClientsErr.message }, { status: 400 })
      const gMap = (gClients || []).reduce((acc: any, c: any) => {
        acc[c.id] = c.full_name
        return acc
      }, {})
      guarantors = (guarantorsRows || []).map((g: any) => ({
        client_id: g.guarantor_client_id,
        client_name: gMap[g.guarantor_client_id] || "",
        guaranteed_amount: Number(g.guaranteed_amount || 0),
        status: g.status,
      }))
    }

    // Repayment summary
    const { data: repayments, error: repErr } = await supabase
      .from("senteloans_loan_repayments")
      .select("id, due_date, total_amount, amount_paid, status")
      .eq("loan_id", loan.id)
      .order("due_date", { ascending: true })
    if (repErr) return NextResponse.json({ error: repErr.message }, { status: 400 })

    const total_installments = (repayments || []).length
    const total_due = (repayments || []).reduce((s: number, r: any) => s + Number(r.total_amount || 0), 0)
    const total_paid = (repayments || []).reduce((s: number, r: any) => s + Number(r.amount_paid || 0), 0)
    const total_outstanding = Math.max(0, total_due - total_paid)
    const overdue_count = (repayments || []).filter((r: any) => String(r.status) === "Overdue").length
    const next_due_date = (repayments || []).find((r: any) => String(r.status) !== "Paid")?.due_date || null

    return NextResponse.json({
      loan: {
        id: loan.id,
        application_id: loan.application_id,
        client_id: loan.client_id,
        client_name,
        client_number,
        loan_product_id: loan.loan_product_id,
        product_name,
        principal_amount: loan.principal_amount,
        interest_rate: loan.interest_rate,
        tenure_months: loan.tenure_months,
        monthly_payment: loan.monthly_payment,
        total_amount: loan.total_amount,
        outstanding_balance: loan.outstanding_balance,
        status: loan.status,
        purpose: loan.purpose,
        collateral_description: loan.collateral_description,
        application_date: loan.application_date,
        approval_date: loan.approval_date,
        disbursement_date: loan.disbursement_date,
        maturity_date: loan.maturity_date,
        next_payment_date: loan.next_payment_date,
        overdue_days: loan.overdue_days,
        guarantors,
        repayment_summary: {
          total_installments,
          total_due,
          total_paid,
          total_outstanding,
          overdue_count,
          next_due_date,
        },
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

// PUT /api/institution/loans/[id]
// Body: { status?, purpose?, collateral_description? }
export async function PUT(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 })

    const body = await req.json()
    const newStatus = typeof body.status === "string" ? body.status.trim() : undefined
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : undefined
    const collateral_description =
      typeof body.collateral_description === "string" ? body.collateral_description.trim() : undefined

    // Load existing loan and actor
    const [{ data: loan, error: loanErr }, { data: actor, error: actorErr }] = await Promise.all([
      supabase
        .from("senteloans_loans")
        .select("id, institution_id, status, approval_date")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("senteloans_users")
        .select("id, institution_id")
        .eq("supabase_user_id", user.id)
        .maybeSingle(),
    ])
    if (loanErr) return NextResponse.json({ error: loanErr.message }, { status: 400 })
    if (!loan) return NextResponse.json({ error: "not_found" }, { status: 404 })
    if (actorErr) return NextResponse.json({ error: actorErr.message }, { status: 400 })
    if (!actor) return NextResponse.json({ error: "user_not_linked" }, { status: 403 })

    if (loan.institution_id !== actor.institution_id) {
      return NextResponse.json({ error: "cross_tenant_operation_forbidden" }, { status: 403 })
    }

    // Allowed transitions (pre-disbursement only here)
    const allowedTargets: Record<string, string[]> = {
      Applied: ["Under Review", "Approved", "Rejected"],
      "Under Review": ["Approved", "Rejected"],
      Approved: [],
      Rejected: [],
      Disbursed: [],
      Active: [],
      Closed: [],
      Defaulted: [],
    }

    const updates: Record<string, any> = {}

    if (typeof purpose !== "undefined") updates.purpose = purpose
    if (typeof collateral_description !== "undefined") updates.collateral_description = collateral_description

    if (typeof newStatus !== "undefined") {
      const current = String(loan.status)
      if (!Object.prototype.hasOwnProperty.call(allowedTargets, current)) {
        return NextResponse.json({ error: "invalid_current_status" }, { status: 400 })
      }
      if (!allowedTargets[current].includes(newStatus)) {
        return NextResponse.json({ error: "invalid_status_transition" }, { status: 400 })
      }
      updates.status = newStatus
      if (newStatus === "Approved" && !loan.approval_date) {
        updates.approval_date = new Date().toISOString().slice(0, 10)
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "no_updates" }, { status: 400 })
    }

    const { error: updErr } = await supabase.from("senteloans_loans").update(updates).eq("id", id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    // Audit log (best-effort)
    await supabase.from("senteloans_audit_logs").insert({
      institution_id: actor.institution_id,
      user_id: actor.id,
      table_name: "senteloans_loans",
      operation: "UPDATE",
      record_id: id,
      new_values: updates,
    })

    // Send notification to client on status change
    if (newStatus) {
      const { data: loanWithClient } = await supabase
        .from("senteloans_loans")
        .select("client_id, principal_amount")
        .eq("id", id)
        .maybeSingle()
      
      if (loanWithClient?.client_id) {
        let notifTemplate = null
        let notifType = 'loan_status_change'
        
        if (newStatus === "Approved") {
          notifTemplate = NotificationTemplates.loanApproved(id, Number(loanWithClient.principal_amount || 0))
          notifType = 'loan_approved'
        } else if (newStatus === "Rejected") {
          notifTemplate = NotificationTemplates.loanRejected(id, Number(loanWithClient.principal_amount || 0))
          notifType = 'loan_rejected'
        } else if (newStatus === "Disbursed") {
          notifTemplate = NotificationTemplates.loanDisbursed(id, Number(loanWithClient.principal_amount || 0))
          notifType = 'loan_disbursed'
        }
        
        if (notifTemplate) {
          await notificationService.create({
            institutionId: actor.institution_id,
            recipientType: 'client',
            recipientId: loanWithClient.client_id,
            type: notifType as any,
            title: notifTemplate.title,
            message: notifTemplate.message,
            actionUrl: notifTemplate.actionUrl,
            metadata: { loan_id: id, amount: loanWithClient.principal_amount, status: newStatus },
          }).catch((e) => console.error('Failed to create loan status notification:', e))
        }
      }
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
