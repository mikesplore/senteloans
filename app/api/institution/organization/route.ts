import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

// GET: return institution organization profile for current user's institution
export async function GET() {
  try {
    const supabase = await createClient()
    const svc = createServiceClient()

    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Map auth.uid() -> institution
    const { data: row, error } = await svc
      .from("senteloans_users")
      .select("institution_id, institutions:senteloans_institutions(id, name, type, address, phone_number, email, license_number, registration_number, website, established_date)")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (error || !row?.institutions) return NextResponse.json({ error: "not_found" }, { status: 404 })

    const inst = (row as any).institutions
    return NextResponse.json({
      id: inst.id,
      name: inst.name,
      type: inst.type,
      address: inst.address || "",
      phone_number: inst.phone_number || "",
      email: inst.email || "",
      license_number: inst.license_number || "",
      registration_number: inst.registration_number || "",
      website: inst.website || "",
      established_date: inst.established_date || null,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
function isValidPhone(phone: string) {
  // simple E.164-ish or local: digits, +, spaces, dashes, 7-20 chars
  return /^[+\d][\d\s-]{6,19}$/.test(phone)
}
function isValidUrl(url: string) {
  try { new URL(url); return true } catch { return false }
}

// PUT: update institution organization profile
export async function PUT(req: Request) {
  try {
    const body = await req.json()
    const {
      address,
      phone_number,
      email,
      license_number,
      registration_number,
      website,
      established_date,
    } = body || {}

    // Basic validations if present
    if (typeof email !== "undefined" && email && !isValidEmail(email)) {
      return NextResponse.json({ error: "invalid_email" }, { status: 400 })
    }
    if (typeof phone_number !== "undefined" && phone_number && !isValidPhone(phone_number)) {
      return NextResponse.json({ error: "invalid_phone" }, { status: 400 })
    }
    if (typeof website !== "undefined" && website && !isValidUrl(website)) {
      return NextResponse.json({ error: "invalid_website" }, { status: 400 })
    }
    if (typeof established_date !== "undefined" && established_date) {
      const d = new Date(established_date)
      if (Number.isNaN(d.getTime())) return NextResponse.json({ error: "invalid_date" }, { status: 400 })
    }

    const supabase = await createClient()
    const svc = createServiceClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Find institution id
    const { data: me, error: meErr } = await svc
      .from("senteloans_users")
      .select("institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (meErr || !me?.institution_id) return NextResponse.json({ error: "not_found" }, { status: 404 })

    const updates: any = {}
    if (typeof address !== "undefined") updates.address = address
    if (typeof phone_number !== "undefined") updates.phone_number = phone_number
    if (typeof email !== "undefined") updates.email = email
    if (typeof license_number !== "undefined") updates.license_number = license_number
    if (typeof registration_number !== "undefined") updates.registration_number = registration_number
    if (typeof website !== "undefined") updates.website = website
    if (typeof established_date !== "undefined") updates.established_date = established_date

    // Persist with user-scoped client for RLS enforcement
    const { error: updErr } = await supabase
      .from("senteloans_institutions")
      .update(updates)
      .eq("id", me.institution_id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    // Fetch updated row with service client and return selected fields
    const { data: inst, error: fetchErr } = await svc
      .from("senteloans_institutions")
      .select("id, name, type, address, phone_number, email, license_number, registration_number, website, established_date")
      .eq("id", me.institution_id)
      .maybeSingle()
    if (fetchErr || !inst) return NextResponse.json({ error: "fetch_failed" }, { status: 500 })

    return NextResponse.json(inst)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
