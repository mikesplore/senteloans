import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) return NextResponse.json({ error: error.message }, { status: 401 })
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = (await req.json()) as { currentPassword?: string; newPassword?: string; confirmPassword?: string }
    const newPassword = (body?.newPassword || "").trim()
    const confirmPassword = (body?.confirmPassword || "").trim()

    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json({ error: "password_too_short" }, { status: 400 })
    }
    if (newPassword !== confirmPassword) {
      return NextResponse.json({ error: "password_mismatch" }, { status: 400 })
    }

    // Supabase can update password directly for the authenticated user
    const { error: updErr } = await supabase.auth.updateUser({ password: newPassword })
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
