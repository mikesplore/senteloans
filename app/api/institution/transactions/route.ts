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
