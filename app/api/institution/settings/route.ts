import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr) return NextResponse.json({ error: userErr.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const svc = createServiceClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("institution_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (appUserErr || !appUser) return NextResponse.json({ error: "no_app_user" }, { status: 403 })

    const { data: inst, error: instErr } = await svc
      .from("senteloans_institutions")
      .select("id, name, type, settings")
      .eq("id", appUser.institution_id)
      .single()
    if (instErr || !inst) return NextResponse.json({ error: "institution_not_found" }, { status: 404 })

    const settings = (inst as any).settings || {}
    const modules = settings.modules || {}

    const normalized = {
      id: inst.id,
      name: inst.name,
      type: inst.type,
      config: {
        modules: {
          loans: Boolean(modules.loans),
          shares: Boolean(modules.shares),
          savings: Boolean(modules.savings),
          mobile_money: Boolean(modules.mobile_money),
        },
        currency: settings.currency || "UGX",
        shareValue: typeof settings.share_value === "number" ? settings.share_value : undefined,
        minimumShares: typeof settings.minimum_shares === "number" ? settings.minimum_shares : undefined,
        maximumShares: typeof settings.maximum_shares === "number" ? settings.maximum_shares : undefined,
        clientTerminology: settings.clientTerminology || "Member",
      },
    }

    return NextResponse.json(normalized)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
