import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/client/savings/[id]
// Returns a single savings account (must belong to the authenticated client) and recent transactions
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_account_id" }, { status: 400 })

    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Resolve client context
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const { data: account, error: accErr } = await supabase
      .from("senteloans_savings_accounts")
      .select("id, account_number, account_type, available_balance, total_balance, status, open_date, last_transaction_date")
      .eq("id", id)
      .eq("client_id", client.id)
      .eq("institution_id", client.institution_id)
      .maybeSingle()
    if (accErr) return NextResponse.json({ error: accErr.message }, { status: 400 })
    if (!account) return NextResponse.json({ error: "not_found" }, { status: 404 })

    const { data: txRows, error: txErr } = await supabase
      .from("senteloans_transactions")
      .select("id, type, amount, mode, description, balance_after, transaction_date")
      .eq("account_id", account.id)
      .eq("client_id", client.id)
      .eq("institution_id", client.institution_id)
      .order("transaction_date", { ascending: false })
      .limit(20)
    if (txErr) return NextResponse.json({ error: txErr.message }, { status: 400 })

    const transactions = (txRows || []).map((t: any) => ({
      id: t.id,
      type: String(t.type),
      amount: Number(t.amount || 0),
      mode: String(t.mode),
      balance: Number(t.balance_after || 0),
      date: t.transaction_date,
      description: t.description || "",
    }))

    return NextResponse.json({ account, transactions })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
