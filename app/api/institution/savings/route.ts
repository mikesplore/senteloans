import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/institution/savings
// Query params: page (1-based), pageSize, status, account_type, search, client_id, limit
export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const url = new URL(req.url)
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1)
    let pageSize = Math.min(Math.max(parseInt(url.searchParams.get("pageSize") || "10", 10), 1), 100)
    const status = url.searchParams.get("status") || ""
    const accountType = url.searchParams.get("account_type") || ""
    const search = url.searchParams.get("search") || ""
    const clientId = url.searchParams.get("client_id") || ""
    const limit = url.searchParams.get("limit") || ""

    // If limit is provided, prefer it over pagination
    if (limit) {
      const n = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 200)
      pageSize = n
    }

    // Build base query (no joins to avoid RLS/relationship issues)
    let query = supabase
      .from("senteloans_savings_accounts")
      .select(
        `id, client_id, account_number, account_type, available_balance, total_balance, status, open_date, last_transaction_date`,
        { count: "exact" }
      )
      .order("open_date", { ascending: false })

    if (status) query = query.eq("status", status)
    if (accountType) query = query.eq("account_type", accountType)
    if (clientId) query = query.eq("client_id", clientId)
    if (search) {
      // For now, search only account_number to keep query simple and RLS-friendly
      query = query.ilike("account_number", `%${search}%`)
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, error, count } = await query.range(from, to)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Enrich accounts with client names (separate query)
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

    // Recent transactions scoped to the fetched accounts
    let recentTx: any[] = []
    if ((data || []).length > 0) {
      const ids = (data || []).map((r: any) => r.id)
      const { data: txRows, error: txErr } = await supabase
        .from("senteloans_transactions")
        .select(`id, type, amount, mode, balance_after, transaction_date, account_id, client_id`)
        .in("account_id", ids)
        .order("transaction_date", { ascending: false })
        .limit(5)
      if (txErr) return NextResponse.json({ error: txErr.message }, { status: 400 })
      recentTx = txRows || []
    }

    // Map account ids to numbers
    const accountIds = Array.from(new Set((recentTx || []).map((t: any) => t.account_id).filter(Boolean)))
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
      account_number: row.account_number,
      account_type: row.account_type,
      available_balance: row.available_balance,
      total_balance: row.total_balance,
      status: row.status,
      open_date: row.open_date,
      client_name: clientMap[row.client_id] || "",
    }))

    const recent = (recentTx || []).map((t: any) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      mode: t.mode,
      balance: t.balance_after,
      date: t.transaction_date,
      memberName: clientMap[t.client_id] || "",
      accountNumber: accountMap[t.account_id] || "",
    }))

    return NextResponse.json({ items, total: count || 0, recentTransactions: recent, page, pageSize })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
