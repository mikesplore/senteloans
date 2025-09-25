import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"

// PUT /api/client/profile
// Allowed fields: village, district, occupation, next_of_kin_name, next_of_kin_phone
export async function PUT(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const payload = await req.json().catch(() => ({}))
    const village = typeof payload.village === "string" ? payload.village.trim() : undefined
    const district = typeof payload.district === "string" ? payload.district.trim() : undefined
    const occupation = typeof payload.occupation === "string" ? payload.occupation.trim() : undefined
    const nextOfKinName = typeof payload.nextOfKinName === "string" ? payload.nextOfKinName.trim() : undefined
    const nextOfKinRelationship =
      typeof payload.nextOfKinRelationship === "string" ? payload.nextOfKinRelationship.trim() : undefined
    const nextOfKinPhone = typeof payload.nextOfKinPhone === "string" ? payload.nextOfKinPhone.trim() : undefined

    // Basic validation
    const errors: string[] = []
    const onlyDigitsPlus = (s: string) => /^\+?[0-9]{7,15}$/.test(s)
    if ((village && village.length > 500) || (district && district.length > 500)) errors.push("location_too_long")
    if (occupation && occupation.length > 500) errors.push("occupation_too_long")
    if (nextOfKinName && nextOfKinName.length > 255) errors.push("next_of_kin_name_too_long")
    if (nextOfKinRelationship && nextOfKinRelationship.length > 500) errors.push("next_of_kin_relationship_too_long")
    if (nextOfKinPhone && !onlyDigitsPlus(nextOfKinPhone)) errors.push("invalid_next_of_kin_phone")
    if (errors.length > 0) return NextResponse.json({ error: errors.join(",") }, { status: 400 })

    // Resolve client
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select(
        "id, institution_id, village, district, occupation, next_of_kin_name, next_of_kin_relationship, next_of_kin_phone",
      )
      .eq("supabase_user_id", user.id)
      .maybeSingle()
    if (clientErr) return NextResponse.json({ error: clientErr.message }, { status: 400 })
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    const updates: Record<string, any> = {}
    if (typeof village !== "undefined") updates.village = village
    if (typeof district !== "undefined") updates.district = district
    if (typeof occupation !== "undefined") updates.occupation = occupation
    if (typeof nextOfKinName !== "undefined") updates.next_of_kin_name = nextOfKinName
    if (typeof nextOfKinRelationship !== "undefined") updates.next_of_kin_relationship = nextOfKinRelationship
    if (typeof nextOfKinPhone !== "undefined") updates.next_of_kin_phone = nextOfKinPhone

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ ok: true, updated: false })
    }

    const admin = createServiceClient()
    const { error: updErr } = await admin
      .from("senteloans_clients")
      .update(updates)
      .eq("id", client.id)
      .eq("institution_id", client.institution_id)
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    // Fetch updated row separately to avoid RETURNING+RLS issues
    const { data: updatedRow, error: selErr } = await admin
      .from("senteloans_clients")
      .select("id, village, district, occupation, next_of_kin_name, next_of_kin_relationship, next_of_kin_phone")
      .eq("id", client.id)
      .maybeSingle()
    if (selErr) return NextResponse.json({ error: selErr.message }, { status: 400 })

    // Fire-and-forget audit log
    auditLogger
      .logUpdate(
        "senteloans_clients",
        client.id,
        {
          village: client.village,
          district: client.district,
          occupation: client.occupation,
          next_of_kin_name: client.next_of_kin_name,
          next_of_kin_relationship: client.next_of_kin_relationship,
          next_of_kin_phone: client.next_of_kin_phone,
        },
        updates,
        client.institution_id,
        user.id,
        undefined,
      )
      .catch(() => null)

    return NextResponse.json({ ok: true, updated: true, profile: updatedRow })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
