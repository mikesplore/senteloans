import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(req: Request) {
  try {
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

    // Parse query params
    const url = new URL(req.url)
    const limit = parseInt(url.searchParams.get("limit") || "50")
    const unreadOnly = url.searchParams.get("unread_only") === "true"

    // Fetch notifications
    let query = supabase
      .from("senteloans_notifications")
      .select("*")
      .eq("recipient_type", "client")
      .eq("recipient_id", client.id)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (unreadOnly) {
      query = query.eq("read", false)
    }

    const { data: notifications, error: notifErr } = await query

    if (notifErr) return NextResponse.json({ error: notifErr.message }, { status: 400 })

    // Get unread count
    const { count: unreadCount, error: countErr } = await supabase
      .from("senteloans_notifications")
      .select("*", { count: "exact", head: true })
      .eq("recipient_type", "client")
      .eq("recipient_id", client.id)
      .eq("read", false)

    if (countErr) console.error("Error fetching unread count:", countErr)

    return NextResponse.json({
      ok: true,
      notifications: notifications || [],
      unreadCount: unreadCount || 0,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
