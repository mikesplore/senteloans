import { NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { auditLogger } from "@/lib/audit/audit-logger"

// POST /api/client/security/change-password
// Body: { currentPassword: string, newPassword: string }
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()
    if (authErr || !user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

    const payload = await req.json().catch(() => ({}))
    const currentPassword = typeof payload.currentPassword === "string" ? payload.currentPassword : ""
    const newPassword = typeof payload.newPassword === "string" ? payload.newPassword : ""

    // Basic validation
    const errors: string[] = []
    if (!currentPassword) errors.push("current_password_required")
    if (!newPassword) errors.push("new_password_required")
    if (newPassword && newPassword.length < 8) errors.push("new_password_too_short")
    if (errors.length > 0) return NextResponse.json({ error: errors.join(",") }, { status: 400 })

    // Verify current password by signing in again
    const email = user.email
    if (!email) return NextResponse.json({ error: "missing_email_on_user" }, { status: 400 })

    const verifyClient = await createClient()
    const { error: verifyErr } = await verifyClient.auth.signInWithPassword({ email, password: currentPassword })
    if (verifyErr) return NextResponse.json({ error: "invalid_current_password" }, { status: 400 })

    // Update password
    const { error: updErr } = await supabase.auth.updateUser({ password: newPassword })
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    // Get app user row for audit context
    const admin = createServiceClient()
    const { data: appUser } = await admin
      .from("senteloans_users")
      .select("id, institution_id")
      .eq("supabase_user_id", user.id)
      .maybeSingle()

    // Fire-and-forget audit log (do not include password values)
    if (appUser) {
      auditLogger
        .logUpdate(
          "auth.users",
          user.id,
          {},
          { password_changed: true },
          appUser.institution_id,
          appUser.id,
          undefined,
        )
        .catch(() => null)
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
