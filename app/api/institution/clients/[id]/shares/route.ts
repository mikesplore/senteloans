import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(_req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const clientId = params.id
    if (!clientId) return NextResponse.json({ error: "missing_client_id" }, { status: 400 })

    const supabase = await createClient()
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr) return NextResponse.json({ error: userErr.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // Resolve institution context
    const svc = createServiceClient()
    const { data: appUser, error: appUserErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (appUserErr || !appUser) return NextResponse.json({ error: "no_app_user" }, { status: 403 })

    // Ensure client belongs to same institution
    const { data: clientRow, error: clientErr } = await svc
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("id", clientId)
      .single()
    if (clientErr || !clientRow) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    if (clientRow.institution_id !== appUser.institution_id) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 })
    }

    const { data, error } = await svc
      .from("senteloans_client_shares")
      .select("id, number_of_shares, share_value, total_value, purchase_date, created_at")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({ shares: data || [] })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function POST(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const clientId = params.id
    if (!clientId) return NextResponse.json({ error: "missing_client_id" }, { status: 400 })

    const body = (await req.json()) as { numberOfShares?: number }
    const numberOfShares = Number(body?.numberOfShares)
    if (!Number.isInteger(numberOfShares) || numberOfShares <= 0) {
      return NextResponse.json({ error: "invalid_number_of_shares" }, { status: 400 })
    }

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
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .single()
    if (appUserErr || !appUser) return NextResponse.json({ error: "no_app_user" }, { status: 403 })

    const { data: clientRow, error: clientErr } = await svc
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("id", clientId)
      .single()
    if (clientErr || !clientRow) return NextResponse.json({ error: "client_not_found" }, { status: 404 })
    if (clientRow.institution_id !== appUser.institution_id) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 })
    }

    // Read institution settings
    const { data: inst, error: instErr } = await svc
      .from("senteloans_institutions")
      .select("settings, type")
      .eq("id", appUser.institution_id)
      .single()
    if (instErr || !inst) return NextResponse.json({ error: "institution_not_found" }, { status: 404 })

    const settings = (inst as any).settings || {}
    const sharesEnabled = Boolean(settings?.modules?.shares)
    const valuePerShare = Number(settings?.share_value)
    const minShares = settings?.minimum_shares != null ? Number(settings.minimum_shares) : undefined
    const maxShares = settings?.maximum_shares != null ? Number(settings.maximum_shares) : undefined

    if (!sharesEnabled) return NextResponse.json({ error: "shares_disabled" }, { status: 400 })
    if (!valuePerShare || Number.isNaN(valuePerShare) || valuePerShare <= 0) {
      return NextResponse.json({ error: "share_value_not_configured" }, { status: 400 })
    }
    if (typeof minShares === "number" && numberOfShares < minShares) {
      return NextResponse.json({ error: `minimum_shares_${minShares}` }, { status: 400 })
    }
    if (typeof maxShares === "number" && numberOfShares > maxShares) {
      return NextResponse.json({ error: `maximum_shares_${maxShares}` }, { status: 400 })
    }

    // Insert using user-scoped client so RLS enforces tenant scoping
    const { data, error } = await supabase
      .from("senteloans_client_shares")
      .insert([
        {
          client_id: clientId,
          number_of_shares: numberOfShares,
          share_value: valuePerShare,
          purchase_date: new Date().toISOString().slice(0, 10),
        },
      ])
      .select("id")
      .maybeSingle()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({ ok: true, id: data?.id })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
