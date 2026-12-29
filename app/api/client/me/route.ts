import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Fetch the client mapped to this Supabase user
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select(
        [
          "id",
          "institution_id",
          "client_number",
          "full_name",
          "phone_number",
          "email",
          "kyc_status",
          "status",
          "passport_photo",
          "join_date",
          // additional profile fields
          "date_of_birth",
          "gender",
          "marital_status",
          "monthly_income",
          "village",
          "district",
          "occupation",
          "next_of_kin_name",
          "next_of_kin_relationship",
          "next_of_kin_phone",
          // payment fields
          "mobile_money_provider",
          "mobile_money_number",
          "bank_name",
          "bank_account_number",
          "bank_account_name",
          "bank_branch",
        ].join(", ")
      )
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const { data: institution, error: instErr } = await supabase
      .from("senteloans_institutions")
      .select("id, name, type, settings, status")
      .eq("id", client.institution_id)
      .maybeSingle()

    if (instErr) return NextResponse.json({ error: instErr.message }, { status: 400 })
    if (!institution) return NextResponse.json({ error: "institution_not_found" }, { status: 404 })

    // Map to UI-friendly shape
    const uiClient = {
      id: client.id,
      institutionId: client.institution_id,
      clientNumber: client.client_number,
      fullName: client.full_name,
      phone: client.phone_number,
      email: client.email,
      kycStatus: client.kyc_status,
      status: client.status,
      avatarUrl: client.passport_photo || null,
      joinDate: client.join_date,
      dateOfBirth: client.date_of_birth || null,
      gender: client.gender || null,
      maritalStatus: client.marital_status || null,
      monthlyIncome: client.monthly_income ?? null,
      village: client.village || "",
      district: client.district || "",
      occupation: client.occupation || "",
      nextOfKinName: client.next_of_kin_name || "",
      nextOfKinRelationship: client.next_of_kin_relationship || "",
      nextOfKinPhone: client.next_of_kin_phone || "",
      mobileMoneyProvider: client.mobile_money_provider || "",
      mobileMoneyNumber: client.mobile_money_number || "",
      bankName: client.bank_name || "",
      bankAccountNumber: client.bank_account_number || "",
      bankAccountName: client.bank_account_name || "",
      bankBranch: client.bank_branch || "",
    }

    const uiInstitution = {
      id: institution.id,
      name: institution.name,
      type: institution.type,
      status: institution.status,
      // Expose as `config` for existing UI compatibility
      config: institution.settings || {},
    }

    return NextResponse.json({ client: uiClient, institution: uiInstitution })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
