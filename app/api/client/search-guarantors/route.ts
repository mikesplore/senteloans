import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

// GET /api/client/search-guarantors?q={search}
// Returns active members from same institution (excluding self) for guarantor selection
export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    // Get current client info
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (clientErr || !client) {
      return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    }

    // Parse query params
    const url = new URL(req.url)
    const searchQuery = url.searchParams.get("q")?.trim() || ""

    if (searchQuery.length < 2) {
      return NextResponse.json({ 
        ok: true, 
        guarantors: [],
        message: "Please enter at least 2 characters to search"
      })
    }

    // Search for active members in same institution (excluding self)
    const svc = createServiceClient()
    let query = svc
      .from("senteloans_clients")
      .select("id, full_name, phone_number, client_number, kyc_status")
      .eq("institution_id", client.institution_id)
      .eq("status", "Active")
      .neq("id", client.id) // Exclude self
      .limit(10)

    // Search by name or phone
    if (searchQuery) {
      query = query.or(`full_name.ilike.%${searchQuery}%,phone_number.ilike.%${searchQuery}%`)
    }

    const { data: members, error: searchErr } = await query

    if (searchErr) {
      console.error("[Guarantor Search] Error:", searchErr)
      return NextResponse.json({ error: searchErr.message }, { status: 400 })
    }

    // Filter to only verified KYC members (best practice for guarantors)
    const verifiedMembers = members?.filter(m => m.kyc_status === "Verified") || []

    // Format response
    const guarantors = verifiedMembers.map(m => ({
      id: m.id,
      full_name: m.full_name,
      phone_number: m.phone_number,
      member_number: m.client_number, // Display as member_number for UI consistency
    }))

    return NextResponse.json({ ok: true, guarantors })
  } catch (e: any) {
    console.error("[Guarantor Search] Unexpected error:", e)
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
