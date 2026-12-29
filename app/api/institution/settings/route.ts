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
        currency: "KES",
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

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as {
      config?: {
        modules?: { loans?: boolean; shares?: boolean; savings?: boolean; mobile_money?: boolean }
        currency?: string
        shareValue?: number
        minimumShares?: number
        maximumShares?: number
        clientTerminology?: string
      }
    }
    const payload = body?.config || {}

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
      .select("id, type, settings")
      .eq("id", appUser.institution_id)
      .single()
    if (instErr || !inst) return NextResponse.json({ error: "institution_not_found" }, { status: 404 })

    const type = (inst as any).type as string
    const current = ((inst as any).settings || {}) as any

    // Merge and validate
    const modules = {
      loans: Boolean(payload.modules?.loans ?? current?.modules?.loans ?? true),
      shares: Boolean(payload.modules?.shares ?? current?.modules?.shares ?? false),
      savings: Boolean(payload.modules?.savings ?? current?.modules?.savings ?? false),
      mobile_money: Boolean(payload.modules?.mobile_money ?? current?.modules?.mobile_money ?? true),
    }

    // Gate by institution type
    const isSaccoOrMfi = type === "SACCO" || type === "MFI"
    if (!isSaccoOrMfi) {
      // Money Lender: disable shares/savings
      modules.shares = false
      modules.savings = false
    }

    const settingsUpdate: any = { ...current, modules }
    if (typeof payload.currency === "string" && payload.currency !== "KES") {
      return NextResponse.json({ error: "invalid_currency" }, { status: 400 })
    }
    settingsUpdate.currency = "KES"
    if (typeof payload.clientTerminology === "string" && payload.clientTerminology.trim().length > 0)
      settingsUpdate.clientTerminology = payload.clientTerminology.trim()
    if (typeof payload.shareValue !== "undefined") settingsUpdate.share_value = Number(payload.shareValue)
    if (typeof payload.minimumShares !== "undefined") settingsUpdate.minimum_shares = Number(payload.minimumShares)
    if (typeof payload.maximumShares !== "undefined") settingsUpdate.maximum_shares = Number(payload.maximumShares)

    // Validation
    if (isSaccoOrMfi && modules.shares) {
      const sv = Number(settingsUpdate.share_value)
      if (!sv || Number.isNaN(sv) || sv <= 0) {
        return NextResponse.json({ error: "share_value_required" }, { status: 400 })
      }
      const min = settingsUpdate.minimum_shares
      const max = settingsUpdate.maximum_shares
      if (typeof min !== "undefined" && (!Number.isInteger(min) || min < 0)) {
        return NextResponse.json({ error: "invalid_minimum_shares" }, { status: 400 })
      }
      if (typeof max !== "undefined" && (!Number.isInteger(max) || max < 0)) {
        return NextResponse.json({ error: "invalid_maximum_shares" }, { status: 400 })
      }
      if (typeof min === "number" && typeof max === "number" && min > max) {
        return NextResponse.json({ error: "min_greater_than_max" }, { status: 400 })
      }
    }

    // Persist using user-scoped client to respect RLS
    const { error: updErr } = await supabase
      .from("senteloans_institutions")
      .update({ settings: settingsUpdate })
      .eq("id", appUser.institution_id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    // Fetch with service client to avoid SELECT RLS issues while building response
    const { data: updatedRow, error: fetchErr } = await svc
      .from("senteloans_institutions")
      .select("id, name, type, settings")
      .eq("id", appUser.institution_id)
      .maybeSingle()
    if (fetchErr) return NextResponse.json({ error: "fetch_after_update_failed" }, { status: 500 })
    if (!updatedRow) return NextResponse.json({ error: "not_updated_or_forbidden" }, { status: 404 })

    const s2: any = (updatedRow as any).settings || {}
    const m2 = s2.modules || {}

    // Best-effort verification: ensure keys present in payload were applied; if not, surface RLS issue
    const expected: any = settingsUpdate
    let notApplied = false
    // Compare modules if provided
    if (payload.modules) {
      for (const k of Object.keys(payload.modules)) {
        if (Boolean(m2[k as keyof typeof m2]) !== Boolean((expected.modules || {})[k])) {
          notApplied = true
          break
        }
      }
    }
    if (!notApplied && typeof payload.currency !== "undefined") {
      if ((s2.currency || null) !== expected.currency) notApplied = true
    }
    if (!notApplied && typeof payload.shareValue !== "undefined") {
      if (Number(s2.share_value ?? NaN) !== Number(expected.share_value)) notApplied = true
    }
    if (!notApplied && typeof payload.minimumShares !== "undefined") {
      if (Number(s2.minimum_shares ?? NaN) !== Number(expected.minimum_shares)) notApplied = true
    }
    if (!notApplied && typeof payload.maximumShares !== "undefined") {
      if (Number(s2.maximum_shares ?? NaN) !== Number(expected.maximum_shares)) notApplied = true
    }
    if (!notApplied && typeof payload.clientTerminology !== "undefined") {
      if ((s2.clientTerminology || null) !== expected.clientTerminology) notApplied = true
    }
    if (notApplied) {
      return NextResponse.json({ error: "not_applied_rls" }, { status: 403 })
    }
    const normalized = {
      id: updatedRow.id,
      type: updatedRow.type,
      config: {
        modules: {
          loans: Boolean(m2.loans),
          shares: Boolean(m2.shares),
          savings: Boolean(m2.savings),
          mobile_money: Boolean(m2.mobile_money),
        },
        currency: "KES",
        shareValue: typeof s2.share_value === "number" ? s2.share_value : undefined,
        minimumShares: typeof s2.minimum_shares === "number" ? s2.minimum_shares : undefined,
        maximumShares: typeof s2.maximum_shares === "number" ? s2.maximum_shares : undefined,
        clientTerminology: s2.clientTerminology || "Member",
      },
    }
    return NextResponse.json(normalized)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
