import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/client/shares
// Returns client's share purchases and totals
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

    const { data: rows, error } = await supabase
      .from("senteloans_client_shares")
      .select("id, number_of_shares, share_value, total_value, purchase_date")
      .eq("client_id", client.id)
      .order("purchase_date", { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    const history = (rows || []).map((r: any) => ({
      id: r.id,
      units: Number(r.number_of_shares || 0),
      shareValue: Number(r.share_value || 0),
      totalValue: Number(r.total_value || 0),
      date: r.purchase_date,
    }))
    const totals = history.reduce((acc: any, h: any) => {
      acc.units += h.units
      acc.totalValue += h.totalValue
      acc.lastShareValue = acc.lastShareValue !== null ? acc.lastShareValue : h.shareValue
      return acc
    }, { units: 0, totalValue: 0, lastShareValue: history[0]?.shareValue ?? null })

    return NextResponse.json({ history, totals })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
