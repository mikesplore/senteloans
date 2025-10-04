import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"
import { notificationService } from "@/lib/notifications/notification-service"
import { NotificationTemplates } from "@/lib/notifications/notification-types"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Resolve client via supabase_user_id
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const { data: loanRows, error: loansErr } = await supabase
      .from("senteloans_loans")
      .select(
        "id, application_id, principal_amount, interest_rate, tenure_months, outstanding_balance, status, next_payment_date, loan_product_id, application_date"
      )
      .eq("client_id", client.id)
      .eq("institution_id", client.institution_id)
      .order("application_date", { ascending: false })
    if (loansErr) return NextResponse.json({ error: loansErr.message }, { status: 400 })

    const productIds = Array.from(new Set((loanRows || []).map((l: any) => l.loan_product_id).filter(Boolean)))
    let productMap: Record<string, string> = {}
    if (productIds.length > 0) {
      const { data: products, error: prodErr } = await supabase
        .from("senteloans_loan_products")
        .select("id, product_name")
        .in("id", productIds)
      if (prodErr) return NextResponse.json({ error: prodErr.message }, { status: 400 })
      productMap = (products || []).reduce((acc: any, p: any) => {
        acc[p.id] = p.product_name
        return acc
      }, {})
    }

    const loans = (loanRows || []).map((l: any) => ({
      id: l.id,
      applicationId: l.application_id,
      principalAmount: Number(l.principal_amount || 0),
      interestRate: Number(l.interest_rate || 0),
      tenure: Number(l.tenure_months || 0),
      outstandingBalance: Number(l.outstanding_balance || 0),
      status: String(l.status || "Applied"),
      nextPaymentDate: l.next_payment_date,
      loanProduct: productMap[l.loan_product_id] || "Loan",
    }))

    return NextResponse.json({ loans })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

// POST /api/client/loans - Create loan application
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    // Get client info
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id, full_name, status, kyc_status")
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (clientErr || !client) {
      return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    }

    // Validate client status
    if (client.status !== "Active") {
      return NextResponse.json({ error: "Client account is not active" }, { status: 400 })
    }

    if (client.kyc_status !== "Verified") {
      return NextResponse.json({ error: "KYC verification required before applying for loans" }, { status: 400 })
    }

    // Parse request body
    const payload = await req.json().catch(() => ({}))
    const {
      loan_product_id,
      principal_amount,
      tenure_months,
      purpose,
      monthly_income,
      collateral_description,
      guarantor_ids,
    } = payload

    // Validate required fields
    if (!loan_product_id) {
      return NextResponse.json({ error: "Loan product is required" }, { status: 400 })
    }
    if (!principal_amount || principal_amount <= 0) {
      return NextResponse.json({ error: "Valid loan amount is required" }, { status: 400 })
    }
    if (!tenure_months || tenure_months <= 0) {
      return NextResponse.json({ error: "Valid tenure is required" }, { status: 400 })
    }
    if (!purpose || purpose.trim().length < 10) {
      return NextResponse.json({ error: "Purpose must be at least 10 characters" }, { status: 400 })
    }
    if (!monthly_income || monthly_income <= 0) {
      return NextResponse.json({ error: "Valid monthly income is required" }, { status: 400 })
    }

    const admin = createServiceClient()

    // Fetch loan product and validate
    const { data: product, error: productErr } = await admin
      .from("senteloans_loan_products")
      .select("id, product_name, interest_rate, minimum_amount, maximum_amount, minimum_tenure_months, maximum_tenure_months, institution_id")
      .eq("id", loan_product_id)
      .eq("institution_id", client.institution_id)
      .maybeSingle()

    if (productErr || !product) {
      return NextResponse.json({ error: "Invalid loan product" }, { status: 400 })
    }

    // Validate amount range
    if (principal_amount < product.minimum_amount || principal_amount > product.maximum_amount) {
      return NextResponse.json({ 
        error: `Loan amount must be between UGX ${product.minimum_amount.toLocaleString()} and UGX ${product.maximum_amount.toLocaleString()}` 
      }, { status: 400 })
    }

    // Validate tenure range
    if (tenure_months < product.minimum_tenure_months || tenure_months > product.maximum_tenure_months) {
      return NextResponse.json({ 
        error: `Tenure must be between ${product.minimum_tenure_months} and ${product.maximum_tenure_months} months` 
      }, { status: 400 })
    }

    // Get institution to check type
    const { data: institution } = await admin
      .from("senteloans_institutions")
      .select("id, type")
      .eq("id", client.institution_id)
      .maybeSingle()

    const institutionType = institution?.type || "SACCO"

    // SACCO-specific validation: require guarantors
    if (institutionType === "SACCO") {
      if (!guarantor_ids || !Array.isArray(guarantor_ids) || guarantor_ids.length === 0) {
        return NextResponse.json({ error: "At least one guarantor is required for SACCO loans" }, { status: 400 })
      }

      // Validate guarantors exist and are active members
      const { data: guarantors, error: guarantorErr } = await admin
        .from("senteloans_clients")
        .select("id, status, kyc_status")
        .in("id", guarantor_ids)
        .eq("institution_id", client.institution_id)

      if (guarantorErr || !guarantors || guarantors.length !== guarantor_ids.length) {
        return NextResponse.json({ error: "Invalid guarantor selection" }, { status: 400 })
      }

      // Validate guarantors are not the applicant
      if (guarantors.some(g => g.id === client.id)) {
        return NextResponse.json({ error: "You cannot select yourself as a guarantor" }, { status: 400 })
      }

      // Validate guarantors are active
      const inactiveGuarantors = guarantors.filter(g => g.status !== "Active")
      if (inactiveGuarantors.length > 0) {
        return NextResponse.json({ error: "All guarantors must be active members" }, { status: 400 })
      }

      // Validate guarantors have verified KYC
      const unverifiedGuarantors = guarantors.filter(g => g.kyc_status !== "Verified")
      if (unverifiedGuarantors.length > 0) {
        return NextResponse.json({ error: "All guarantors must have verified KYC status" }, { status: 400 })
      }
    }

    // Money Lender validation: require collateral
    if (institutionType === "Money Lender") {
      if (!collateral_description || collateral_description.trim().length < 20) {
        return NextResponse.json({ error: "Detailed collateral description is required (minimum 20 characters)" }, { status: 400 })
      }
    }

    // Calculate loan details
    const rate = product.interest_rate / 100 / 12 // Monthly rate
    const monthlyPayment = (principal_amount * rate * Math.pow(1 + rate, tenure_months)) / (Math.pow(1 + rate, tenure_months) - 1)
    const totalAmount = monthlyPayment * tenure_months

    // Generate unique application ID (format: LA-YYYYMMDD-XXXXXX)
    const today = new Date()
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '')
    const randomSuffix = Math.floor(Math.random() * 1000000).toString().padStart(6, '0')
    const applicationId = `LA-${dateStr}-${randomSuffix}`

    // Create loan application
    const loanInsert = {
      institution_id: client.institution_id,
      client_id: client.id,
      loan_product_id: product.id,
      application_id: applicationId,
      principal_amount,
      interest_rate: product.interest_rate,
      tenure_months,
      purpose: purpose.trim(),
      monthly_payment: Math.round(monthlyPayment),
      total_amount: Math.round(totalAmount),
      outstanding_balance: principal_amount,
      collateral_description: collateral_description?.trim() || null,
      application_date: today.toISOString().split('T')[0], // YYYY-MM-DD format
      status: "Applied",
      created_by: client.id,
    }

    const { data: loan, error: loanErr } = await admin
      .from("senteloans_loans")
      .insert(loanInsert)
      .select("id, application_id")
      .single()

    if (loanErr) {
      console.error("[Client Loan Application] Insert error:", loanErr)
      return NextResponse.json({ error: loanErr.message }, { status: 400 })
    }

    // Create guarantor records for SACCOs
    if (institutionType === "SACCO" && guarantor_ids && guarantor_ids.length > 0) {
      const guarantorInserts = guarantor_ids.map((gid: string) => ({
        loan_id: loan.id,
        guarantor_client_id: gid,
        institution_id: client.institution_id,
      }))

      const { error: guarantorInsertErr } = await admin
        .from("senteloans_loan_guarantors")
        .insert(guarantorInserts)

      if (guarantorInsertErr) {
        console.error("[Client Loan Application] Guarantor insert error:", guarantorInsertErr)
        // Non-fatal - loan is created, just log the error
      }
    }

    // Audit log
    await auditLogger
      .logInsert("senteloans_loans", loan.id, loanInsert, client.institution_id, user.id)
      .catch(e => console.error("[Audit] Error:", e))

    // Notify institution admins and managers
    const { data: admins } = await admin
      .from("senteloans_users")
      .select("id")
      .eq("institution_id", client.institution_id)
      .in("role", ["institution_admin", "manager"])
      .neq("id", client.id) // Exclude client if they somehow have dual role

    if (admins && admins.length > 0) {
      const notifTemplate = NotificationTemplates.pendingLoanApproval(
        client.full_name,
        principal_amount,
        loan.id
      )

      const adminNotifications = admins.map(admin => ({
        institutionId: client.institution_id,
        recipientType: "institution_user" as const,
        recipientId: admin.id,
        type: "pending_loan_approval" as const,
        title: notifTemplate.title,
        message: notifTemplate.message,
        actionUrl: notifTemplate.actionUrl,
        metadata: {
          client_id: client.id,
          client_name: client.full_name,
          loan_id: loan.id,
          amount: principal_amount,
          product_name: product.product_name,
        },
      }))

      await notificationService.createBulk(adminNotifications)
        .catch(e => console.error("[Notification] Error:", e))
    }

    return NextResponse.json({ 
      ok: true, 
      loanId: loan.id,
      applicationId: loan.application_id 
    })
  } catch (e: any) {
    console.error("[Client Loan Application] Unexpected error:", e)
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
