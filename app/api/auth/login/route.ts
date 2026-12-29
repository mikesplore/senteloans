import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySameOrigin,
} from "@/lib/starvalue/cookie-token"
import { addAudit, findUserByEmail, toPublicUser, verifyPassword } from "@/lib/starvalue/data"
import { getRoleHomePath } from "@/lib/starvalue/format"

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(4).max(128),
})

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 })
  }

  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 })
  }

  const user = findUserByEmail(parsed.data.email)
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 })
  }

  if (user.status !== "active") {
    return NextResponse.json(
      { error: "This account is suspended. Contact your Star Value administrator." },
      { status: 403 },
    )
  }

  const token = await signSessionToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    branchId: user.branchId,
  })

  addAudit({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: "Signed In",
    target: user.email,
    detail: "Authenticated to Star Value portal.",
  })

  const res = NextResponse.json({
    user: toPublicUser(user),
    redirectTo: getRoleHomePath(user.role),
  })
  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req))
  return res
}
