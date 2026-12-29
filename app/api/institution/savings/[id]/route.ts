import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/institution/savings/[id]
export async function GET(
  _req: Request,
  { params: paramsP }: { params: Promise<{ id: string }> }
) {
  const params = await paramsP
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 })

    // Fetch the savings account (RLS enforces tenant access via institution_id)
    const { data: acc, error: accErr } = await supabase
      .from("senteloans_savings_accounts")
      .select("id, client_id, institution_id, account_number, account_type, available_balance, total_balance, status, open_date, last_transaction_date")
      .eq("id", id)
      .maybeSingle()
    if (accErr) return NextResponse.json({ error: accErr.message }, { status: 400 })
    if (!acc) return NextResponse.json({ error: "not_found" }, { status: 404 })

    // Enrich with client name
    let clientName = ""
    if (acc.client_id) {
      const { data: client, error: clientErr } = await supabase
        .from("senteloans_clients")
        .select("id, full_name")
        .eq("id", acc.client_id)
        .maybeSingle()
      if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
      clientName = client?.full_name || ""
    }

    // Recent transactions for this account
    const { data: tx, error: txErr } = await supabase
      .from("senteloans_transactions")
      .select("id, type, amount, mode, description, balance_after, transaction_date")
      .eq("account_id", acc.id)
      .order("transaction_date", { ascending: false })
      .limit(25)
    if (txErr) return NextResponse.json({ error: txErr.message }, { status: 400 })

    return NextResponse.json({
      account: {
        id: acc.id,
        client_id: acc.client_id,
        institution_id: acc.institution_id,
        account_number: acc.account_number,
        account_type: acc.account_type,
        available_balance: acc.available_balance,
        total_balance: acc.total_balance,
        status: acc.status,
        open_date: acc.open_date,
        last_transaction_date: acc.last_transaction_date,
        client_name: clientName,
      },
      transactions: (tx || []).map((t: any) => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        mode: t.mode,
        description: t.description,
        balance: t.balance_after,
        date: t.transaction_date,
      })),
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

// PUT /api/institution/savings/[id]
export async function PUT(
  req: Request,
  { params: paramsP }: { params: Promise<{ id: string }> }
) {
  const params = await paramsP
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const id = params.id
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 })

    const body = await req.json()
    const { status } = body as { status?: string }

    const updates: any = {}

    if (typeof status !== "undefined") {
      const allowed = ["Active", "Inactive", "Suspended", "Closed"]
      if (!allowed.includes(String(status))) {
        return NextResponse.json({ error: "invalid_status" }, { status: 400 })
      }
      // Fetch current account to enforce transition rules
      const { data: current, error: curErr } = await supabase
        .from("senteloans_savings_accounts")
        .select("id, status")
        .eq("id", id)
        .maybeSingle()
      if (curErr) return NextResponse.json({ error: curErr.message }, { status: 400 })
      if (!current) return NextResponse.json({ error: "not_found" }, { status: 404 })
      // Disallow Closed -> Active transition
      if (current.status === "Closed" && status === "Active") {
        return NextResponse.json({ error: "invalid_transition_closed_to_active" }, { status: 400 })
      }
      updates.status = status
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "no_changes" }, { status: 400 })
    }

    const { error: updErr } = await supabase
      .from("senteloans_savings_accounts")
      .update(updates)
      .eq("id", id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    const { data: acc, error: accErr } = await supabase
      .from("senteloans_savings_accounts")
      .select("id, client_id, institution_id, account_number, account_type, available_balance, total_balance, status, open_date, last_transaction_date")
      .eq("id", id)
      .maybeSingle()
    if (accErr) return NextResponse.json({ error: accErr.message }, { status: 400 })

    return NextResponse.json({ ok: true, account: acc })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
