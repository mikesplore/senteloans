import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    // Verify system admin
    const { data: systemUser } = await svc
      .from("senteloans_users")
      .select("id, role, supabase_user_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (!systemUser || systemUser.role !== "system_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    // Expect fields from client wizard
    const uiType: string | undefined = body.type
    const type = uiType === "sacco" ? "SACCO" : uiType === "mfi" ? "MFI" : uiType === "money-lender" ? "Money Lender" : body.type

    const insertRow: any = {
      name: body.name,
      type,
      address: body.address || null,
      phone_number: body.phone || null,
      email: body.email || null,
      website: body.website || null,
      registration_number: body.registrationNumber || null,
      license_number: body.licenseNumber || null,
      status: body.status || "Active",
      settings: {
        clientTerminology: body.clientTerminology || "Client",
        contactPerson: body.contactPerson || null,
        modules: body.modules || {},
        features: body.features || {},
      },
    }

    const { data, error } = await svc
      .from("senteloans_institutions")
      .insert(insertRow)
      .select("id")
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({ ok: true, id: data?.id })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
