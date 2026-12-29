import { NextResponse, type NextRequest } from "next/server"
import { getClearSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/starvalue/cookie-token"

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE_NAME, "", getClearSessionCookieOptions(req))
  return res
}
