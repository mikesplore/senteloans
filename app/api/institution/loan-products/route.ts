import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/institution/loan-products
// Query params: status (defaults to Active), limit
export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const url = new URL(req.url)
    const status = url.searchParams.get("status") || "Active"
    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "100", 10), 1), 200)

    let query = supabase
      .from("senteloans_loan_products")
      .select(
        "id, product_name, product_code, description, minimum_amount, maximum_amount, interest_rate, minimum_tenure_months, maximum_tenure_months, interest_calculation_method, collateral_required, guarantors_required, processing_fee_percentage, insurance_required, status"
      )
      .order("product_name", { ascending: true })
      .limit(limit)

    if (status) query = query.eq("status", status)

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({ items: data || [] })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
