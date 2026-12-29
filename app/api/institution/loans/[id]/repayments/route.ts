import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/institution/loans/[id]/repayments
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

    // Ensure the loan is accessible (RLS will enforce institution scope)
    const { data: loan, error: loanErr } = await supabase
      .from("senteloans_loans")
      .select("id")
      .eq("id", id)
      .maybeSingle()
    if (loanErr) return NextResponse.json({ error: loanErr.message }, { status: 400 })
    if (!loan) return NextResponse.json({ error: "not_found" }, { status: 404 })

    const { data: rows, error } = await supabase
      .from("senteloans_loan_repayments")
      .select("installment_number, due_date, principal_amount, interest_amount, total_amount, amount_paid, status")
      .eq("loan_id", id)
      .order("installment_number", { ascending: true })

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    const repayments = (rows || []).map((r: any) => ({
      installment: r.installment_number,
      due_date: r.due_date,
      principal: Number(r.principal_amount || 0),
      interest: Number(r.interest_amount || 0),
      total: Number(r.total_amount || 0),
      amount_paid: Number(r.amount_paid || 0),
      status: String(r.status || "Pending"),
    }))

    return NextResponse.json({ repayments })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
