import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(_req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const clientId = params.id
    if (!clientId) return NextResponse.json({ error: "Missing client id" }, { status: 400 })

    const supabase = await createClient()
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr) return NextResponse.json({ error: userErr.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    // Resolve app user/institution context
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (appUserErr) return NextResponse.json({ error: `lookup_by_uid: ${appUserErr.message}` }, { status: 403 })

    // Fetch core client
    const { data: clientRowRaw, error: clientErr } = await svc
      .from("senteloans_clients")
      .select(
        [
          "id",
          "institution_id",
          "client_number",
          "full_name",
          "supabase_user_id",
          "date_of_birth",
          "gender",
          "marital_status",
          "client_type",
          "phone_number",
          "email",
          "national_id",
          "district",
          "village",
          "occupation",
          "monthly_income",
          "loan_officer",
          "notes",
          "next_of_kin_name",
          "next_of_kin_relationship",
          "next_of_kin_phone",
          "passport_photo",
          "national_id_front",
          "national_id_back",
          // payout fields stored directly on clients
          "mobile_money_provider",
          "mobile_money_number",
          "bank_name",
          "bank_account_number",
          "bank_account_name",
          "bank_branch",
          "kyc_status",
          "status",
          "join_date",
        ].join(",")
      )
      .eq("institution_id", appUser.institution_id)
      .eq("id", clientId)
      .single()
    if (clientErr) return NextResponse.json({ error: `client_query: ${clientErr.message}` }, { status: 400 })
    const clientRow: any = clientRowRaw
    if (!clientRow) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    // Aggregate shares (optional for SACCOs)
    const { data: sharesAgg, error: sharesErr } = await svc
      .from("senteloans_client_shares")
      .select("number_of_shares, share_value, total_value")
      .eq("client_id", clientId)
    if (sharesErr) {
      // Non-blocking: still return client even if shares fail
      // eslint-disable-next-line no-console
      console.warn("shares_query error", sharesErr.message)
    }

    let numberOfShares = 0
    let shareValue = 0
    let totalShareValue = 0
    if (sharesAgg && sharesAgg.length > 0) {
      numberOfShares = sharesAgg.reduce((acc: number, r: any) => acc + (r.number_of_shares || 0), 0)
      const last = sharesAgg[sharesAgg.length - 1]
      shareValue = last?.share_value || sharesAgg[0]?.share_value || 0
      totalShareValue = sharesAgg.reduce((acc: number, r: any) => acc + (r.total_value || 0), 0)
    }

    return NextResponse.json({
      client: {
        id: clientRow.id,
        client_number: clientRow.client_number,
        full_name: clientRow.full_name,
        supabase_user_id: clientRow.supabase_user_id,
        date_of_birth: clientRow.date_of_birth,
        gender: clientRow.gender,
        marital_status: clientRow.marital_status,
        client_type: clientRow.client_type,
        phone_number: clientRow.phone_number,
        email: clientRow.email,
        national_id: clientRow.national_id,
        district: clientRow.district,
        village: clientRow.village,
        occupation: clientRow.occupation,
        monthly_income: clientRow.monthly_income,
        loan_officer: clientRow.loan_officer,
        notes: clientRow.notes,
        next_of_kin_name: clientRow.next_of_kin_name,
        next_of_kin_relationship: clientRow.next_of_kin_relationship,
        next_of_kin_phone: clientRow.next_of_kin_phone,
        passport_photo: clientRow.passport_photo,
        national_id_front: clientRow.national_id_front,
        national_id_back: clientRow.national_id_back,
        kyc_status: clientRow.kyc_status,
        status: clientRow.status,
        join_date: clientRow.join_date,
        number_of_shares: numberOfShares,
        share_value: shareValue,
        total_share_value: totalShareValue,
        // payout fields from clients table
        mobile_money_provider: clientRow.mobile_money_provider,
        mobile_money_number: clientRow.mobile_money_number,
        bank_name: clientRow.bank_name,
        bank_account_number: clientRow.bank_account_number,
        bank_account_name: clientRow.bank_account_name,
        bank_branch: clientRow.bank_branch,
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function PATCH(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const clientId = params.id
    if (!clientId) return NextResponse.json({ error: "Missing client id" }, { status: 400 })

    const body = (await req.json()) as Record<string, any>
    // Whitelist updatable fields from UI
    const allowed: Record<string, any> = {}
    const map: Record<string, string> = {
      fullName: "full_name",
      email: "email",
      phoneNumber: "phone_number",
      dateOfBirth: "date_of_birth",
      gender: "gender",
      maritalStatus: "marital_status",
      locationDistrict: "district",
      locationVillage: "village",
      occupation: "occupation",
      monthlyIncome: "monthly_income",
      nextOfKin: "next_of_kin_name",
      nextOfKinRelationship: "next_of_kin_relationship",
      nextOfKinPhone: "next_of_kin_phone",
      notes: "notes",
      status: "status",
      kycStatus: "kyc_status",
      loanOfficer: "loan_officer",
      // payout fields (single-table approach)
      mobileMoneyProvider: "mobile_money_provider",
      mobileMoneyNumber: "mobile_money_number",
      bankName: "bank_name",
      bankAccountNumber: "bank_account_number",
      bankAccountName: "bank_account_name",
      bankBranch: "bank_branch",
    }

    // Simple server-side validation
    if (typeof body.fullName === "string" && body.fullName.trim().length > 0) {
      allowed[map.fullName] = body.fullName.trim()
    }
    if (typeof body.email === "string") {
      const email = body.email.trim()
      if (email.length > 0) allowed[map.email] = email
      else allowed[map.email] = null
    }
    if (typeof body.phoneNumber === "string") allowed[map.phoneNumber] = body.phoneNumber.trim()
    if (typeof body.dateOfBirth === "string" && body.dateOfBirth) allowed[map.dateOfBirth] = body.dateOfBirth
    if (typeof body.gender === "string") allowed[map.gender] = body.gender
    if (typeof body.maritalStatus === "string") allowed[map.maritalStatus] = body.maritalStatus
    if (typeof body.location === "string") {
      // If a single location string was provided, attempt to split "village, district"
      const parts = body.location.split(",")
      if (parts.length >= 2) {
        allowed[map.locationVillage] = parts[0].trim()
        allowed[map.locationDistrict] = parts.slice(1).join(",").trim()
      } else {
        allowed[map.locationVillage] = body.location.trim()
      }
    }
    if (typeof body.occupation === "string") allowed[map.occupation] = body.occupation
    if (typeof body.notes === "string") allowed[map.notes] = body.notes
    if (typeof body.monthlyIncome !== "undefined") {
      const income = Number(body.monthlyIncome)
      if (!Number.isNaN(income) && income >= 0) allowed[map.monthlyIncome] = income
    }
    if (typeof body.nextOfKin === "string") allowed[map.nextOfKin] = body.nextOfKin
    if (typeof body.nextOfKinRelationship === "string")
      allowed[map.nextOfKinRelationship] = body.nextOfKinRelationship
    if (typeof body.nextOfKinPhone === "string") allowed[map.nextOfKinPhone] = body.nextOfKinPhone
    if (typeof body.status === "string") allowed[map.status] = body.status
    if (typeof body.kycStatus === "string") allowed[map.kycStatus] = body.kycStatus
    if (typeof body.loanOfficer === "string") allowed[map.loanOfficer] = body.loanOfficer
    // payout fields
    if (typeof body.mobileMoneyProvider === "string") {
      const v = body.mobileMoneyProvider.trim()
      if (v.length > 0) allowed[map.mobileMoneyProvider] = v
      else allowed[map.mobileMoneyProvider] = null
    }
    if (typeof body.mobileMoneyNumber === "string") {
      const v = body.mobileMoneyNumber.trim()
      if (v.length > 0) allowed[map.mobileMoneyNumber] = v
      else allowed[map.mobileMoneyNumber] = null
    }
    if (typeof body.bankName === "string") {
      const v = body.bankName.trim()
      if (v.length > 0) allowed[map.bankName] = v
      else allowed[map.bankName] = null
    }
    if (typeof body.bankAccountNumber === "string") {
      const v = body.bankAccountNumber.trim()
      if (v.length > 0) allowed[map.bankAccountNumber] = v
      else allowed[map.bankAccountNumber] = null
    }
    if (typeof body.bankAccountName === "string") {
      const v = body.bankAccountName.trim()
      if (v.length > 0) allowed[map.bankAccountName] = v
      else allowed[map.bankAccountName] = null
    }
    if (typeof body.bankBranch === "string") {
      const v = body.bankBranch.trim()
      if (v.length > 0) allowed[map.bankBranch] = v
      else allowed[map.bankBranch] = null
    }

    // Ensure there's something to update
    if (Object.keys(allowed).length === 0) {
      return NextResponse.json({ error: "no_updatable_fields" }, { status: 400 })
    }

    // Resolve current app user and client institution to produce clearer errors
    const svc = createServiceClient()
    const supabase = await createClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", (await supabase.auth.getUser()).data.user?.id ?? "")
      .single()
    if (appUserErr) return NextResponse.json({ error: `auth_context: ${appUserErr.message}` }, { status: 401 })

    const { data: targetClient, error: targetErr } = await svc
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("id", clientId)
      .single()
    if (targetErr) return NextResponse.json({ error: `client_lookup: ${targetErr.message}` }, { status: 404 })
    if (targetClient.institution_id !== appUser.institution_id) {
      return NextResponse.json({ error: "forbidden: client does not belong to your institution" }, { status: 403 })
    }

    // Perform the update with the user-scoped client so RLS enforces institution scoping
    const { data, error } = await supabase
      .from("senteloans_clients")
      .update(allowed)
      .eq("id", clientId)
      .eq("institution_id", appUser.institution_id)
      .select("id")
      .maybeSingle()
    if (error) return NextResponse.json({ error: `update_failed: ${error.message}` }, { status: 400 })
    if (!data) return NextResponse.json({ error: "not_updated_or_not_found" }, { status: 404 })

    return NextResponse.json({ ok: true, id: data.id })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
