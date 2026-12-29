import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/client/savings
// Returns all savings accounts for the authenticated client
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

    const { data: accounts, error } = await supabase
      .from("senteloans_savings_accounts")
      .select("id, account_number, account_type, available_balance, total_balance, status, open_date, last_transaction_date")
      .eq("client_id", client.id)
      .eq("institution_id", client.institution_id)
      .order("open_date", { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({ accounts: accounts || [] })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
