import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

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
