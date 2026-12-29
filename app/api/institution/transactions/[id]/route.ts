import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/institution/transactions/[id]
export async function GET(
  _req: Request,
  { params: paramsP }: { params: Promise<{ id: string }> }
) {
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

    // Fetch transaction (RLS ensures institution scoping)
    const { data: tx, error: txErr } = await supabase
      .from("senteloans_transactions")
      .select(
        "id, institution_id, client_id, account_id, loan_id, transaction_number, type, amount, mode, description, reference_number, balance_before, balance_after, processed_by, transaction_date, status, created_at"
      )
      .eq("id", id)
      .maybeSingle()
    if (txErr) return NextResponse.json({ error: txErr.message }, { status: 400 })
    if (!tx) return NextResponse.json({ error: "not_found" }, { status: 404 })

    // Enrich data (best-effort)
    let clientName = ""
    if (tx.client_id) {
      const { data: client, error: clientErr } = await supabase
        .from("senteloans_clients")
        .select("id, full_name")
        .eq("id", tx.client_id)
        .maybeSingle()
      if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
      clientName = client?.full_name || ""
    }

    let accountNumber = ""
    if (tx.account_id) {
      const { data: account, error: accErr } = await supabase
        .from("senteloans_savings_accounts")
        .select("id, account_number")
        .eq("id", tx.account_id)
        .maybeSingle()
      if (accErr) return NextResponse.json({ error: accErr.message }, { status: 400 })
      accountNumber = account?.account_number || ""
    }

    let loanApplicationId = ""
    if (tx.loan_id) {
      const { data: loan, error: loanErr } = await supabase
        .from("senteloans_loans")
        .select("id, application_id")
        .eq("id", tx.loan_id)
        .maybeSingle()
      if (loanErr) return NextResponse.json({ error: loanErr.message }, { status: 400 })
      loanApplicationId = loan?.application_id || ""
    }

    let processedByName = ""
    if (tx.processed_by) {
      const { data: u, error: userErr } = await supabase
        .from("senteloans_users")
        .select("id, full_name")
        .eq("id", tx.processed_by)
        .maybeSingle()
      if (userErr) return NextResponse.json({ error: userErr.message }, { status: 400 })
      processedByName = u?.full_name || ""
    }

    return NextResponse.json({
      transaction: {
        id: tx.id,
        institution_id: tx.institution_id,
        transaction_number: tx.transaction_number,
        type: tx.type,
        amount: tx.amount,
        mode: tx.mode,
        description: tx.description,
        reference_number: tx.reference_number,
        balance_before: tx.balance_before,
        balance_after: tx.balance_after,
        transaction_date: tx.transaction_date,
        status: tx.status,
        created_at: tx.created_at,
        // relations
        client_id: tx.client_id,
        client_name: clientName,
        account_id: tx.account_id,
        account_number: accountNumber,
        loan_id: tx.loan_id,
        loan_application_id: loanApplicationId,
        processed_by: tx.processed_by,
        processed_by_name: processedByName,
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
