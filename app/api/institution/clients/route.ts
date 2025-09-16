import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const search = (searchParams.get("search") || "").trim()
    const status = (searchParams.get("status") || "").trim()
    const kyc = (searchParams.get("kyc") || "").trim()
    const pageSize = Math.min(parseInt(searchParams.get("limit") || "50", 10) || 50, 100)

    const supabase = await createClient()
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr) return NextResponse.json({ error: userErr.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // Load current app user with service client to avoid RLS issues when resolving institution context
    const svc = createServiceClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id, role, status")
      .eq("supabase_user_id", user.id)
      .single()
    if (appUserErr) return NextResponse.json({ error: `lookup_by_uid: ${appUserErr.message}` }, { status: 403 })
    if (!appUser) return NextResponse.json({ error: "no_app_user_profile: No application user profile linked to this account" }, { status: 404 })

    // Query clients with service client but strictly scoped to the user's institution_id
    let query = svc
      .from("senteloans_clients")
      .select(
        [
          "id",
          "client_number",
          "full_name",
          "phone_number",
          "email",
          "district",
          "status",
          "kyc_status",
          "loan_officer",
        ].join(",")
      )
      .eq("institution_id", appUser.institution_id)
      .order("created_at", { ascending: false })
      .limit(pageSize)

    if (search) {
      // Simple OR filter on name, client_number, phone, email
      query = query.or(
        `full_name.ilike.%${search}%,client_number.ilike.%${search}%,phone_number.ilike.%${search}%,email.ilike.%${search}%`
      )
    }
    if (status) {
      query = query.eq("status", status)
    }
    if (kyc) {
      query = query.eq("kyc_status", kyc)
    }

    const { data, error } = await query
    if (error) return NextResponse.json({ error: `clients_query: ${error.message}` }, { status: 400 })

    return NextResponse.json({ clients: data || [] })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, any>

    // Required fields from schema
    const requiredFields = [
      "fullName",
      "phoneNumber",
      "nationalId",
      "dateOfBirth",
      "gender",
      "clientType",
    ] as const

    // Basic validation
    for (const f of requiredFields) {
      if (!body[f] || (typeof body[f] === "string" && body[f].trim().length === 0)) {
        return NextResponse.json({ error: `missing_field: ${f}` }, { status: 400 })
      }
    }

    // Normalize phone (simple example: ensure "+256" prefix)
    let phone: string = String(body.phoneNumber).trim()
    if (phone.startsWith("0")) phone = "+256" + phone.slice(1)
    if (!phone.startsWith("+256")) {
      return NextResponse.json({ error: "invalid_phone_ug_format" }, { status: 400 })
    }

    // Email validation if provided
    if (typeof body.email === "string" && body.email.trim()) {
      const email = body.email.trim()
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRe.test(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 })
    }

    // Auth context
    const supabase = await createClient()
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr) return NextResponse.json({ error: userErr.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // Resolve institution via service client
    const svc = createServiceClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (appUserErr || !appUser) return NextResponse.json({ error: "no_app_user" }, { status: 403 })

    // Generate unique client_number per institution: e.g., IN{shortInst}-{yyMM}-{rand}
    const inst = String(appUser.institution_id).slice(0, 6).replace(/-/g, "").toUpperCase()
    const now = new Date()
    const yymm = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}`
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
    const candidate = `C${inst}-${yymm}-${rand}`

    // Prepare insert payload mapping
    const insertPayload: Record<string, any> = {
      institution_id: appUser.institution_id,
      client_number: candidate,
      full_name: String(body.fullName).trim(),
      date_of_birth: body.dateOfBirth,
      gender: body.gender,
      client_type: body.clientType,
      phone_number: phone,
      national_id: String(body.nationalId).trim(),
      // Optional fields
      email: typeof body.email === "string" ? body.email.trim() || null : null,
      marital_status: typeof body.maritalStatus === "string" ? body.maritalStatus : null,
      district: typeof body.district === "string" ? body.district : null,
      village: typeof body.village === "string" ? body.village : null,
      occupation: typeof body.occupation === "string" ? body.occupation : null,
      monthly_income:
        typeof body.monthlyIncome !== "undefined" && body.monthlyIncome !== null && !Number.isNaN(Number(body.monthlyIncome))
          ? Number(body.monthlyIncome)
          : null,
      loan_officer: typeof body.loanOfficer === "string" ? body.loanOfficer : null,
      join_date: body.joinDate || new Date().toISOString().slice(0, 10),
    }

    // Insert using user-scoped client so RLS enforces institution scope
    const { data, error } = await supabase
      .from("senteloans_clients")
      .insert([insertPayload])
      .select("id, client_number")
      .maybeSingle()
    if (error) {
      // Possible unique constraint violations: client_number or national_id per institution
      return NextResponse.json({ error: `create_failed: ${error.message}` }, { status: 400 })
    }
    if (!data) return NextResponse.json({ error: "create_failed_no_record" }, { status: 400 })

    return NextResponse.json({ id: data.id, client_number: data.client_number }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
