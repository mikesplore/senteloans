import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function PATCH(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    const notificationId = params.id
    if (!notificationId) return NextResponse.json({ error: "missing_notification_id" }, { status: 400 })

    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const svc = createServiceClient()

    // Get institution user record
    const { data: instUser, error: userErr } = await svc
      .from("senteloans_users")
      .select("id, institution_id, role")
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (userErr || !instUser) return NextResponse.json({ error: "user_not_found" }, { status: 404 })

    // Parse body
    const body = (await req.json().catch(() => ({}))) as { read?: boolean }

    // Verify ownership and update
    const { error: updateErr } = await svc
      .from("senteloans_notifications")
      .update({
        read: body.read !== undefined ? body.read : true,
        read_at: body.read !== false ? new Date().toISOString() : null,
      })
      .eq("id", notificationId)
      .eq("recipient_type", "institution_user")
      .eq("recipient_id", instUser.id)

    if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 400 })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
