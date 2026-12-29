import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 })

    // Resolve client (RLS will also ensure scoping, but we need institution for joins)
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    // Fetch loan (RLS ensures it belongs to this client)
    const { data: loan, error: loanErr } = await supabase
      .from("senteloans_loans")
      .select(
        "id, application_id, client_id, loan_product_id, principal_amount, interest_rate, tenure_months, outstanding_balance, status, purpose, application_date, approval_date, disbursement_date, maturity_date, next_payment_date, overdue_days, created_by"
      )
      .eq("id", id)
      .maybeSingle()
    if (loanErr) return NextResponse.json({ error: loanErr.message }, { status: 400 })
    if (!loan) return NextResponse.json({ error: "not_found" }, { status: 404 })

    // Product name
    let product_name = "Loan"
    if (loan.loan_product_id) {
      const { data: prod } = await supabase
        .from("senteloans_loan_products")
        .select("product_name")
        .eq("id", loan.loan_product_id)
        .maybeSingle()
      if (prod?.product_name) product_name = prod.product_name
    }

    // Repayments
    const { data: repaymentsRows, error: repErr } = await supabase
      .from("senteloans_loan_repayments")
      .select("installment_number, due_date, principal_amount, interest_amount, total_amount, amount_paid, status")
      .eq("loan_id", loan.id)
      .order("installment_number", { ascending: true })
    if (repErr) return NextResponse.json({ error: repErr.message }, { status: 400 })

    const repayments = (repaymentsRows || []).map((r: any) => ({
      installment: Number(r.installment_number || 0),
      dueDate: r.due_date,
      principalAmount: Number(r.principal_amount || 0),
      interestAmount: Number(r.interest_amount || 0),
      totalAmount: Number(r.total_amount || 0),
      amountPaid: Number(r.amount_paid || 0),
      status: String(r.status || "Pending"),
    }))

    // Officer name (optional)
    let loanOfficer: string | null = null
    if (loan.created_by) {
      const { data: officer } = await supabase
        .from("senteloans_users")
        .select("full_name")
        .eq("id", loan.created_by)
        .maybeSingle()
      loanOfficer = officer?.full_name || null
    }

    return NextResponse.json({
      loan: {
        id: loan.id,
        applicationId: loan.application_id,
        loanProduct: product_name,
        principalAmount: Number(loan.principal_amount || 0),
        interestRate: Number(loan.interest_rate || 0),
        tenure: Number(loan.tenure_months || 0),
        outstandingBalance: Number(loan.outstanding_balance || 0),
        status: String(loan.status || "Applied"),
        purpose: loan.purpose || "",
        applicationDate: loan.application_date,
        approvalDate: loan.approval_date,
        disbursementDate: loan.disbursement_date,
        maturityDate: loan.maturity_date,
        nextPaymentDate: loan.next_payment_date,
        overdueDays: Number(loan.overdue_days || 0),
        loanOfficer,
        repayments,
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
