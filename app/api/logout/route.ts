import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST() {
  try {
    const supabase = await createClient()
    // This clears the auth cookies (access/refresh or unified cookie) via the SSR helpers
    await supabase.auth.signOut()
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Failed to logout" }, { status: 500 })
  }
}

// Allow GET -> POST for convenience when wiring simple links (optional)
export const GET = POST
