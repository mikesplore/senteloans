import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { notificationService } from "@/lib/notifications/notification-service"
import { NotificationTemplates } from "@/lib/notifications/notification-types"

// GET /api/institution/loans
// Query params: page (1-based), pageSize, status, product_id, q (client name/number/phone)
export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const url = new URL(req.url)
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1)
    const pageSize = Math.min(Math.max(parseInt(url.searchParams.get("pageSize") || "10", 10), 1), 100)
    const status = (url.searchParams.get("status") || "").trim()
    const productId = (url.searchParams.get("product_id") || "").trim()
    const q = (url.searchParams.get("q") || "").trim()

    // If q is provided, find matching client IDs first (RLS will auto-scope institution)
    let matchedClientIds: string[] = []
    if (q) {
      const { data: clients, error: clientsErr } = await supabase
        .from("senteloans_clients")
        .select("id")
        .or(`full_name.ilike.%${q}%,client_number.ilike.%${q}%,phone_number.ilike.%${q}%,email.ilike.%${q}%`)
        .limit(200)
      if (clientsErr) return NextResponse.json({ error: clientsErr.message }, { status: 400 })
      matchedClientIds = (clients || []).map((c: any) => c.id)
      if (matchedClientIds.length === 0) {
        return NextResponse.json({ items: [], total: 0, page, pageSize })
      }
    }

    // Base query from loans table (no joins)
    let query = supabase
      .from("senteloans_loans")
      .select(
        `id, institution_id, client_id, loan_product_id, application_id, principal_amount, interest_rate, tenure_months, outstanding_balance, status, approval_date, disbursement_date, application_date`,
        { count: "exact" }
      )
      .order("application_date", { ascending: false })

    if (status) query = query.eq("status", status)
    if (productId) query = query.eq("loan_product_id", productId)
    if (q && matchedClientIds.length > 0) query = query.in("client_id", matchedClientIds)

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, error, count } = await query.range(from, to)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Enrich with client and product names (separate queries)
    const clientIds = Array.from(new Set((data || []).map((r: any) => r.client_id).filter(Boolean)))
    const productIds = Array.from(new Set((data || []).map((r: any) => r.loan_product_id).filter(Boolean)))

    let clientMap: Record<string, { name: string; number?: string }> = {}
    if (clientIds.length > 0) {
      const { data: clients2, error: clientsErr2 } = await supabase
        .from("senteloans_clients")
        .select("id, full_name, client_number")
        .in("id", clientIds)
      if (clientsErr2) return NextResponse.json({ error: clientsErr2.message }, { status: 400 })
      clientMap = (clients2 || []).reduce((acc: any, c: any) => {
        acc[c.id] = { name: c.full_name, number: c.client_number }
        return acc
      }, {})
    }

    let productMap: Record<string, string> = {}
    if (productIds.length > 0) {
      const { data: prods, error: prodErr } = await supabase
        .from("senteloans_loan_products")
        .select("id, product_name")
        .in("id", productIds)
      if (prodErr) return NextResponse.json({ error: prodErr.message }, { status: 400 })
      productMap = (prods || []).reduce((acc: any, p: any) => {
        acc[p.id] = p.product_name
        return acc
      }, {})
    }

    const items = (data || []).map((row: any) => ({
      id: row.id,
      application_id: row.application_id,
      memberName: clientMap[row.client_id]?.name || "",
      memberNumber: clientMap[row.client_id]?.number || "",
      productName: productMap[row.loan_product_id] || "",
      principal_amount: row.principal_amount,
      interest_rate: row.interest_rate,
      tenure_months: row.tenure_months,
      outstanding_balance: row.outstanding_balance,
      status: row.status,
      approval_date: row.approval_date,
      disbursement_date: row.disbursement_date,
      application_date: row.application_date,
    }))

    return NextResponse.json({ items, total: count || 0, page, pageSize })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

// POST /api/institution/loans
// Body: { client_id, loan_product_id, principal_amount, tenure_months, purpose, collateral_description?, guarantors?: { client_id: string, amount?: number }[] , guarantor_ids?: string[] }
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const body = await req.json()
    const client_id = String(body.client_id || "").trim()
    const loan_product_id = String(body.loan_product_id || "").trim()
    const principal_amount = Number(body.principal_amount)
    const tenure_months = Number(body.tenure_months)
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : ""
    const collateral_description = typeof body.collateral_description === "string" ? body.collateral_description.trim() : null

    // Basic validation
    if (!client_id) return NextResponse.json({ error: "client_id_required" }, { status: 400 })
    if (!loan_product_id) return NextResponse.json({ error: "loan_product_id_required" }, { status: 400 })
    if (!Number.isFinite(principal_amount) || principal_amount <= 0)
      return NextResponse.json({ error: "invalid_principal_amount" }, { status: 400 })
    if (!Number.isFinite(tenure_months) || tenure_months <= 0)
      return NextResponse.json({ error: "invalid_tenure_months" }, { status: 400 })
    if (!purpose) return NextResponse.json({ error: "purpose_required" }, { status: 400 })

    // Resolve actor (institution scope)
    const { data: actor, error: actorErr } = await supabase
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (actorErr) return NextResponse.json({ error: actorErr.message }, { status: 400 })
    if (!actor) return NextResponse.json({ error: "user_not_linked" }, { status: 403 })

    // Load borrower and product to validate institution consistency and limits
    const [{ data: borrower, error: borrowerErr }, { data: product, error: productErr }] = await Promise.all([
      supabase
        .from("senteloans_clients")
        .select("id, institution_id, status, kyc_status")
        .eq("id", client_id)
        .maybeSingle(),
      supabase
        .from("senteloans_loan_products")
        .select(
          "id, institution_id, status, interest_rate, minimum_amount, maximum_amount, maximum_tenure_months, guarantors_required"
        )
        .eq("id", loan_product_id)
        .maybeSingle(),
    ])
    if (borrowerErr) return NextResponse.json({ error: borrowerErr.message }, { status: 400 })
    if (!borrower) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    if (productErr) return NextResponse.json({ error: productErr.message }, { status: 400 })
    if (!product) return NextResponse.json({ error: "loan_product_not_found" }, { status: 404 })

    if (borrower.institution_id !== actor.institution_id || product.institution_id !== actor.institution_id) {
      return NextResponse.json({ error: "cross_tenant_operation_forbidden" }, { status: 403 })
    }
    if (String(product.status) !== "Active") return NextResponse.json({ error: "product_not_active" }, { status: 400 })
    if (String(borrower.status) !== "Active") return NextResponse.json({ error: "borrower_not_active" }, { status: 400 })

    // Enforce product constraints
    if (Number.isFinite(product.minimum_amount) && principal_amount < Number(product.minimum_amount)) {
      return NextResponse.json({ error: "below_min_amount" }, { status: 400 })
    }
    if (Number.isFinite(product.maximum_amount) && principal_amount > Number(product.maximum_amount)) {
      return NextResponse.json({ error: "above_max_amount" }, { status: 400 })
    }
    if (
      Number.isFinite(product.maximum_tenure_months) &&
      tenure_months > Number(product.maximum_tenure_months)
    ) {
      return NextResponse.json({ error: "above_max_tenure" }, { status: 400 })
    }

    // Normalize guarantors input
    const inputGuarantors: { client_id: string; amount?: number }[] = Array.isArray(body.guarantors)
      ? body.guarantors
          .map((g: any) => ({ client_id: String(g?.client_id || "").trim(), amount: g?.amount }))
          .filter((g: any) => g.client_id)
      : Array.isArray(body.guarantor_ids)
      ? (body.guarantor_ids as string[])
          .map((id) => ({ client_id: String(id || "").trim() }))
          .filter((g) => g.client_id)
      : []

    // Deduplicate and validate borrower != guarantor
    const uniqGuars = Array.from(new Map(inputGuarantors.map((g) => [g.client_id, g])).values()).filter(
      (g) => g.client_id !== client_id
    )

    if ((product.guarantors_required || 0) > 0 && uniqGuars.length < Number(product.guarantors_required)) {
      return NextResponse.json({ error: "insufficient_guarantors" }, { status: 400 })
    }

    // Validate guarantors belong to same institution and are active
    if (uniqGuars.length > 0) {
      const guarIds = uniqGuars.map((g) => g.client_id)
      const { data: guarRows, error: guarErr } = await supabase
        .from("senteloans_clients")
        .select("id, institution_id, status")
        .in("id", guarIds)
      if (guarErr) return NextResponse.json({ error: guarErr.message }, { status: 400 })
      const bad = (guarRows || []).find(
        (r: any) => r.institution_id !== actor.institution_id || String(r.status) !== "Active"
      )
      if (bad) return NextResponse.json({ error: "invalid_guarantor" }, { status: 400 })
    }

    // Compute monthly payment (approx.) for UI convenience
    const annualRate = Number(product.interest_rate) || 0
    const monthlyRate = annualRate / 100 / 12
    let monthly_payment: number | null = null
    let total_amount: number | null = null
    if (monthlyRate > 0) {
      const n = tenure_months
      const P = principal_amount
      const r = monthlyRate
      const mp = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
      if (Number.isFinite(mp)) {
        monthly_payment = Math.round(mp)
        total_amount = Math.round(mp * n)
      }
    }

    // Generate application_id unique per institution (best-effort)
    const application_id = `LN-${Date.now()}`
    const today = new Date().toISOString().slice(0, 10)

    const insertPayload: any = {
      institution_id: actor.institution_id,
      client_id,
      loan_product_id,
      application_id,
      principal_amount,
      interest_rate: annualRate,
      tenure_months,
      monthly_payment,
      total_amount,
      status: "Applied",
      purpose,
      collateral_description,
      application_date: today,
      created_by: actor.id,
    }

    const { data: loanRow, error: loanInsErr } = await supabase
      .from("senteloans_loans")
      .insert(insertPayload)
      .select("id, application_id")
      .maybeSingle()
    if (loanInsErr) return NextResponse.json({ error: loanInsErr.message }, { status: 400 })

    // Insert guarantors if provided
    if (loanRow && uniqGuars.length > 0) {
      let guarantorsToInsert = uniqGuars.map((g) => ({
        loan_id: loanRow.id,
        guarantor_client_id: g.client_id,
        guaranteed_amount: Number.isFinite(g.amount) && Number(g.amount) >= 0 ? Number(g.amount) : 0,
        status: "Active",
      }))

      // If any guaranteed_amount is 0, distribute evenly as a fallback
      if (guarantorsToInsert.some((g) => g.guaranteed_amount === 0)) {
        const per = Math.round((principal_amount / guarantorsToInsert.length) * 100) / 100
        guarantorsToInsert = guarantorsToInsert.map((g) => ({ ...g, guaranteed_amount: per }))
      }

      const { error: guarInsErr } = await supabase
        .from("senteloans_loan_guarantors")
        .insert(guarantorsToInsert)
      if (guarInsErr) return NextResponse.json({ error: `guarantors_insert_failed: ${guarInsErr.message}` }, { status: 400 })
    }

    // Audit log (best-effort)
    await supabase.from("senteloans_audit_logs").insert({
      institution_id: actor.institution_id,
      user_id: actor.id,
      table_name: "senteloans_loans",
      operation: "INSERT",
      record_id: loanRow?.id,
      new_values: insertPayload,
    })

    // Notify institution admins about new loan application
    const svc = createServiceClient()
    const { data: clientInfo } = await svc
      .from("senteloans_clients")
      .select("full_name")
      .eq("id", client_id)
      .maybeSingle()
    
    // Get institution admins/managers to notify (exclude the creator)
    const { data: admins } = await svc
      .from("senteloans_users")
      .select("id")
      .eq("institution_id", actor.institution_id)
      .in("role", ["institution_admin", "manager"])
      .neq("id", actor.id)
    
    if (admins && admins.length > 0 && clientInfo && loanRow) {
      const notifTemplate = NotificationTemplates.pendingLoanApproval(
        clientInfo.full_name,
        principal_amount,
        loanRow.id
      )
      
      // Create notification for each admin
      const adminNotifications = admins.map(admin => ({
        institutionId: actor.institution_id,
        recipientType: 'institution_user' as const,
        recipientId: admin.id,
        type: 'pending_loan_approval' as const,
        title: notifTemplate.title,
        message: notifTemplate.message,
        actionUrl: notifTemplate.actionUrl,
        metadata: { 
          loan_id: loanRow.id, 
          client_id, 
          client_name: clientInfo.full_name, 
          amount: principal_amount 
        },
      }))
      
      await notificationService.createBulk(adminNotifications)
        .catch((e) => console.error('Failed to create loan application notifications:', e))
    }

    return NextResponse.json({ ok: true, id: loanRow?.id, application_id })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
