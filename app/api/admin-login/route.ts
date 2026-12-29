import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  try {
    const { email, password } = (await req.json()) as { email?: string; password?: string }

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error || !data?.user) {
      return NextResponse.json({ error: error?.message || "Invalid credentials" }, { status: 401 })
    }

    // Verify role is system_admin
    const { data: systemUser, error: profileErr } = await supabase
      .from("senteloans_users")
      .select("id, role, supabase_user_id")
      .eq("supabase_user_id", data.user.id)
      .single()

    if (profileErr || !systemUser) {
      // Not found in app users table
      await supabase.auth.signOut()
      return NextResponse.json({ error: "User not provisioned" }, { status: 403 })
    }

    if (systemUser.role !== "system_admin") {
      await supabase.auth.signOut()
      return NextResponse.json({ error: "Not authorized" }, { status: 403 })
    }

    // Auth cookies are set by the SSR client under the hood
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}
