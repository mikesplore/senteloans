import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/client/loan-products
// Fetch institution's active loan products for client loan application
export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    // Get client info
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (clientErr || !client) {
      return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    }

    // Fetch active loan products for institution
    const { data: products, error: productsErr } = await supabase
      .from("senteloans_loan_products")
      .select("id, product_name, description, interest_rate, minimum_amount, maximum_amount, minimum_tenure_months, maximum_tenure_months")
      .eq("institution_id", client.institution_id)
      .eq("status", "Active")
      .order("product_name")

    if (productsErr) {
      return NextResponse.json({ error: productsErr.message }, { status: 400 })
    }

    // Format response
    const loanProducts = (products || []).map(p => ({
      id: p.id,
      name: p.product_name,
      description: p.description || "",
      interestRate: Number(p.interest_rate || 0),
      minAmount: Number(p.minimum_amount || 0),
      maxAmount: Number(p.maximum_amount || 0),
      minTenure: Number(p.minimum_tenure_months || 1),
      maxTenure: Number(p.maximum_tenure_months || 12),
    }))

    return NextResponse.json({ ok: true, products: loanProducts })
  } catch (e: any) {
    console.error("[Client Loan Products] Error:", e)
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
