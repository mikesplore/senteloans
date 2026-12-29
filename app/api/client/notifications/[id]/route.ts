import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const notificationId = params.id
    if (!notificationId) return NextResponse.json({ error: "missing_notification_id" }, { status: 400 })

    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    // Get client record
    const { data: client, error: clientErr } = await supabase
      .from("senteloans_clients")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    if (clientErr || !client) return NextResponse.json({ error: "client_not_found" }, { status: 404 })

    // Parse body
    const body = (await req.json().catch(() => ({}))) as { read?: boolean }

    // Verify ownership and update
    const { error: updateErr } = await supabase
      .from("senteloans_notifications")
      .update({
        read: body.read !== undefined ? body.read : true,
        read_at: body.read !== false ? new Date().toISOString() : null,
      })
      .eq("id", notificationId)
      .eq("recipient_type", "client")
      .eq("recipient_id", client.id)

    if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 400 })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
