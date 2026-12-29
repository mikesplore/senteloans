import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

// Accepts: { docType: 'passport_photo' | 'national_id_front' | 'national_id_back', url: string }
export async function POST(req: Request, { params: paramsP }: { params: Promise<{ id: string }> }) {
  const params = await paramsP
  try {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Supabase environment variables are not configured" }, { status: 500 })
    }

    const body = (await req.json()) as { docType?: string; url?: string }
    const allowed = new Set(["passport_photo", "national_id_front", "national_id_back"]) as Set<string>
    if (!body?.docType || !body?.url || !allowed.has(body.docType)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    const column = body.docType

    const { error } = await supabase
      .from("senteloans_clients")
      .update({ [column]: body.url })
      .eq("id", params.id)
      .select("id")
      .maybeSingle()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 400 })
  }
}
