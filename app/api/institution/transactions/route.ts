import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/institution/transactions
// Query params: page (1-based), pageSize, type, mode, date_from, date_to, search
export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const url = new URL(req.url)
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1)
    const pageSize = Math.min(Math.max(parseInt(url.searchParams.get("pageSize") || "10", 10), 1), 100)
    const type = url.searchParams.get("type") || ""
    const mode = url.searchParams.get("mode") || ""
    const dateFrom = url.searchParams.get("date_from") || ""
    const dateTo = url.searchParams.get("date_to") || ""
    const search = url.searchParams.get("search") || ""

    // Base transactions query
    let query = supabase
      .from("senteloans_transactions")
      .select(
        `id, client_id, account_id, loan_id, transaction_number, type, amount, mode, description, reference_number, balance_after, transaction_date`,
        { count: "exact" }
      )
      .order("transaction_date", { ascending: false })

    if (type) query = query.eq("type", type)
    if (mode) query = query.eq("mode", mode)
    if (dateFrom) query = query.gte("transaction_date", dateFrom)
    if (dateTo) query = query.lte("transaction_date", dateTo)
    if (search) {
      // Keep RLS-friendly simple filters: search description or transaction_number
      query = query.or(
        `description.ilike.%${search}%,transaction_number.ilike.%${search}%`
      )
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, error, count } = await query.range(from, to)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Enrich with client names
    const clientIds = Array.from(new Set((data || []).map((r: any) => r.client_id).filter(Boolean)))
    let clientMap: Record<string, string> = {}
    if (clientIds.length > 0) {
      const { data: clients, error: clientsErr } = await supabase
        .from("senteloans_clients")
        .select("id, full_name")
        .in("id", clientIds)
      if (clientsErr) return NextResponse.json({ error: clientsErr.message }, { status: 400 })
      clientMap = (clients || []).reduce((acc: any, c: any) => {
        acc[c.id] = c.full_name
        return acc
      }, {})
    }

    // Enrich with account numbers
    const accountIds = Array.from(new Set((data || []).map((r: any) => r.account_id).filter(Boolean)))
    let accountMap: Record<string, string> = {}
    if (accountIds.length > 0) {
      const { data: accRows, error: accErr } = await supabase
        .from("senteloans_savings_accounts")
        .select("id, account_number")
        .in("id", accountIds)
      if (accErr) return NextResponse.json({ error: accErr.message }, { status: 400 })
      accountMap = (accRows || []).reduce((acc: any, a: any) => {
        acc[a.id] = a.account_number
        return acc
      }, {})
    }

    const items = (data || []).map((row: any) => ({
      id: row.id,
      transaction_number: row.transaction_number,
      memberName: clientMap[row.client_id] || "",
      description: row.description || "",
      amount: row.amount,
      mode: row.mode,
      date: row.transaction_date,
      type: row.type,
      balance: row.balance_after,
      accountNumber: accountMap[row.account_id] || "",
    }))

    // Recent transactions (separate query; small size)
    const { data: recentTx, error: txErr } = await supabase
      .from("senteloans_transactions")
      .select(`id, transaction_number, type, amount, mode, balance_after, transaction_date, account_id, client_id, description`)
      .order("transaction_date", { ascending: false })
      .limit(10)
    if (txErr) return NextResponse.json({ error: txErr.message }, { status: 400 })

    const recent = (recentTx || []).map((t: any) => ({
      id: t.id,
      transaction_number: t.transaction_number,
      type: t.type,
      amount: t.amount,
      mode: t.mode,
      balance: t.balance_after,
      date: t.transaction_date,
      description: t.description || "",
      memberName: clientMap[t.client_id] || "",
      accountNumber: accountMap[t.account_id] || "",
    }))

    return NextResponse.json({ items, total: count || 0, page, pageSize, recentTransactions: recent })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

// POST /api/institution/transactions
// Body: { client_id, account_id, type: 'Deposit' | 'Withdrawal', amount: number, mode: 'Cash' | 'Mobile Money' | 'Bank Transfer' | 'Cheque' | 'Card', description?: string, reference_number?: string, transaction_date?: string }
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const body = await req.json()
    const {
      client_id,
      account_id,
      type,
      amount,
      mode,
      description = "",
      reference_number = "",
      transaction_date,
    } = body || {}

    // Basic validation
    if (!client_id) return NextResponse.json({ error: "client_id_required" }, { status: 400 })
    if (!account_id) return NextResponse.json({ error: "account_id_required" }, { status: 400 })
    if (!type || !["Deposit", "Withdrawal"].includes(String(type))) {
      return NextResponse.json({ error: "invalid_type" }, { status: 400 })
    }
    const amt = Number(amount)
    if (!Number.isFinite(amt) || amt <= 0) return NextResponse.json({ error: "invalid_amount" }, { status: 400 })
    const validModes = ["Cash", "Mobile Money", "Bank Transfer", "Cheque", "Card"]
    if (!mode || !validModes.includes(String(mode))) return NextResponse.json({ error: "invalid_mode" }, { status: 400 })

    // Resolve processed_by from current user
    const { data: actor, error: actorErr } = await supabase
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (actorErr) return NextResponse.json({ error: actorErr.message }, { status: 400 })
    if (!actor) return NextResponse.json({ error: "user_not_linked" }, { status: 403 })

    // Fetch client and account, validate institution consistency and status
    const [{ data: client, error: clientErr }, { data: account, error: accErr }] = await Promise.all([
      supabase.from("senteloans_clients").select("id, institution_id, status").eq("id", client_id).maybeSingle(),
      supabase.from("senteloans_savings_accounts").select("id, institution_id, status, available_balance, total_balance").eq("id", account_id).maybeSingle(),
    ])
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    if (accErr) return NextResponse.json({ error: accErr.message }, { status: 400 })
    if (!account) return NextResponse.json({ error: "account_not_found" }, { status: 404 })

    if (client.institution_id !== actor.institution_id || account.institution_id !== actor.institution_id) {
      return NextResponse.json({ error: "cross_tenant_operation_forbidden" }, { status: 403 })
    }
    if (String(account.status) !== "Active") {
      return NextResponse.json({ error: "account_not_active" }, { status: 400 })
    }

    const balance_before = Number(account.available_balance || 0)
    let balance_after = balance_before

    if (type === "Deposit") {
      balance_after = balance_before + amt
    } else if (type === "Withdrawal") {
      if (amt > balance_before) return NextResponse.json({ error: "insufficient_funds" }, { status: 400 })
      balance_after = balance_before - amt
    }

    // Generate transaction_number (unique within institution)
    const transaction_number = `TXN-${Date.now()}`
    const txDate = transaction_date ? new Date(transaction_date).toISOString() : new Date().toISOString()

    // Perform updates sequentially (best-effort atomicity). TODO: move to SQL function/transaction.
    // 1) Update account balances and last_transaction_date
    const { error: updErr } = await supabase
      .from("senteloans_savings_accounts")
      .update({
        available_balance: balance_after,
        total_balance: balance_after,
        last_transaction_date: txDate,
      })
      .eq("id", account_id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    // 2) Insert transaction
    const insertPayload: any = {
      institution_id: actor.institution_id,
      client_id,
      account_id,
      loan_id: null,
      transaction_number,
      type,
      amount: amt,
      mode,
      description,
      reference_number,
      balance_before,
      balance_after,
      processed_by: actor.id,
      transaction_date: txDate,
      status: "Completed",
    }
    const { data: txRow, error: insErr } = await supabase
      .from("senteloans_transactions")
      .insert(insertPayload)
      .select("id")
      .maybeSingle()
    if (insErr) return NextResponse.json({ error: insErr.message }, { status: 400 })

    // 3) Audit log (best-effort)
    await supabase
      .from("senteloans_audit_logs")
      .insert({
        institution_id: actor.institution_id,
        user_id: actor.id,
        table_name: "senteloans_transactions",
        operation: "INSERT",
        record_id: txRow?.id,
        new_values: insertPayload,
      })

    return NextResponse.json({ ok: true, id: txRow?.id, transaction_number, balance_after })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
