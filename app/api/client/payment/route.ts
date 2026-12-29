import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"

// PUT /api/client/payment
// Body: { mobileMoneyProvider?, mobileMoneyNumber?, bankName?, bankAccountNumber?, bankAccountName?, bankBranch? }
export async function PUT(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const payload = await req.json().catch(() => ({}))
    const mobileMoneyProvider = typeof payload.mobileMoneyProvider === "string" ? payload.mobileMoneyProvider.trim() : undefined
    const mobileMoneyNumber = typeof payload.mobileMoneyNumber === "string" ? payload.mobileMoneyNumber.trim() : undefined
    const bankName = typeof payload.bankName === "string" ? payload.bankName.trim() : undefined
    const bankAccountNumber = typeof payload.bankAccountNumber === "string" ? payload.bankAccountNumber.trim() : undefined
    const bankAccountName = typeof payload.bankAccountName === "string" ? payload.bankAccountName.trim() : undefined
    const bankBranch = typeof payload.bankBranch === "string" ? payload.bankBranch.trim() : undefined

    const errors: string[] = []
    const phoneRe = /^\+?[0-9]{7,15}$/
    if (mobileMoneyProvider && mobileMoneyProvider.length > 255) errors.push("mobile_money_provider_too_long")
    if (mobileMoneyNumber && !phoneRe.test(mobileMoneyNumber)) errors.push("invalid_mobile_money_number")
    if (bankName && bankName.length > 255) errors.push("bank_name_too_long")
    if (bankAccountNumber && bankAccountNumber.length > 50) errors.push("bank_account_number_too_long")
    if (bankAccountName && bankAccountName.length > 255) errors.push("bank_account_name_too_long")
    if (bankBranch && bankBranch.length > 255) errors.push("bank_branch_too_long")
    if (errors.length > 0) return NextResponse.json({ error: errors.join(",") }, { status: 400 })

    // Resolve client row by current user
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select(
        "id, institution_id, mobile_money_provider, mobile_money_number, bank_name, bank_account_number, bank_account_name, bank_branch",
      )
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const updates: Record<string, any> = {}
    if (typeof mobileMoneyProvider !== "undefined") updates.mobile_money_provider = mobileMoneyProvider
    if (typeof mobileMoneyNumber !== "undefined") updates.mobile_money_number = mobileMoneyNumber
    if (typeof bankName !== "undefined") updates.bank_name = bankName
    if (typeof bankAccountNumber !== "undefined") updates.bank_account_number = bankAccountNumber
    if (typeof bankAccountName !== "undefined") updates.bank_account_name = bankAccountName
    if (typeof bankBranch !== "undefined") updates.bank_branch = bankBranch

    if (Object.keys(updates).length === 0) return NextResponse.json({ ok: true, updated: false })

    const admin = createServiceClient()
    const { error: updErr } = await admin
      .from("senteloans_clients")
      .update(updates)
      .eq("id", client.id)
      .eq("institution_id", client.institution_id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    const { data: updatedRow, error: selErr } = await admin
      .from("senteloans_clients")
      .select("id, mobile_money_provider, mobile_money_number, bank_name, bank_account_number, bank_account_name, bank_branch")
      .eq("id", client.id)
      .maybeSingle()
    if (selErr) return NextResponse.json({ error: selErr.message }, { status: 400 })

    auditLogger
      .logUpdate(
        "senteloans_clients",
        client.id,
        {
          mobile_money_provider: client.mobile_money_provider,
          mobile_money_number: client.mobile_money_number,
          bank_name: client.bank_name,
          bank_account_number: client.bank_account_number,
          bank_account_name: client.bank_account_name,
          bank_branch: client.bank_branch,
        },
        updates,
        client.institution_id,
        user.id,
      )
      .catch(() => null)

    return NextResponse.json({ ok: true, updated: true, payment: updatedRow })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
