import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Resolve client
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    // Recent transactions (limit 20)
    const { data: txRows, error: txErr } = await supabase
      .from("senteloans_transactions")
      .select("id, transaction_number, type, amount, mode, description, balance_after, transaction_date, account_id")
      .eq("client_id", client.id)
      .eq("institution_id", client.institution_id)
      .order("transaction_date", { ascending: false })
      .limit(20)
    if (txErr) return NextResponse.json({ error: txErr.message }, { status: 400 })

    // Savings aggregates
    const { data: savRows, error: savErr } = await supabase
      .from("senteloans_savings_accounts")
      .select("total_balance")
      .eq("client_id", client.id)
      .eq("institution_id", client.institution_id)
    if (savErr) return NextResponse.json({ error: savErr.message }, { status: 400 })
    const totalSavings = (savRows || []).reduce((s: number, r: any) => s + Number(r.total_balance || 0), 0)

    // Shares aggregate (if any)
    const { data: shareRows, error: shareErr } = await supabase
      .from("senteloans_client_shares")
      .select("total_value")
      .eq("client_id", client.id)
    if (shareErr) return NextResponse.json({ error: shareErr.message }, { status: 400 })
    const totalShares = (shareRows || []).reduce((s: number, r: any) => s + Number(r.total_value || 0), 0)

    const transactions = (txRows || []).map((t: any) => ({
      id: t.id,
      account_id: t.account_id,
      transaction_number: t.transaction_number,
      type: String(t.type),
      amount: Number(t.amount || 0),
      mode: String(t.mode),
      balance: Number(t.balance_after || 0),
      date: t.transaction_date,
      description: t.description || "",
    }))

    return NextResponse.json({ transactions, aggregates: { totalSavings, totalShares } })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
