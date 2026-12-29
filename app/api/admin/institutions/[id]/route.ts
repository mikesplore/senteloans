import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(_req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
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

  const { data, error } = await svc
    .from("senteloans_institutions")
    .select("id, name, type, status, registration_number, license_number, address, phone_number, email, website, established_date, settings, created_at, updated_at")
    .eq("id", params.id)
    .single()

  if (error || !data) return NextResponse.json({ error: error?.message || "Not found" }, { status: 404 })
  return NextResponse.json({ institution: data })
}

export async function PATCH(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const body = await req.json()
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    const { data: systemUser } = await svc
      .from("senteloans_users")
      .select("id, role, supabase_user_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (!systemUser || systemUser.role !== "system_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    // Map editable fields
    const update: Record<string, any> = {}
    if (typeof body.name === "string") update.name = body.name
    if (typeof body.type === "string") update.type = body.type // 'SACCO' | 'MFI' | 'Money Lender'
    if (typeof body.status === "string") update.status = body.status // enum
    if (typeof body.email === "string") update.email = body.email
    if (typeof body.phone === "string") update.phone_number = body.phone
    if (typeof body.address === "string") update.address = body.address
    if (typeof body.registrationNumber === "string") update.registration_number = body.registrationNumber
    if (typeof body.licenseNumber === "string") update.license_number = body.licenseNumber
    if (typeof body.website === "string") update.website = body.website

    // Settings JSON: merge existing with provided subset (clientTerminology, modules, contactPerson)
    const { data: currentRow } = await svc
      .from("senteloans_institutions")
      .select("settings")
      .eq("id", params.id)
      .single()
    const currentSettings = (currentRow?.settings as any) || {}

    const newSettings: any = { ...currentSettings }
    if (typeof body.clientTerminology === "string") newSettings.clientTerminology = body.clientTerminology
    if (typeof body.contactPerson === "string") newSettings.contactPerson = body.contactPerson
    if (body.modules && typeof body.modules === "object") {
      newSettings.modules = { ...(currentSettings.modules || {}), ...body.modules }
    }
    if (Object.keys(newSettings).length > 0) update.settings = newSettings

    const { error } = await svc
      .from("senteloans_institutions")
      .update(update)
      .eq("id", params.id)

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
