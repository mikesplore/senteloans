import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { NextResponse, type NextRequest } from "next/server"
import {
  SESSION_COOKIE_NAME,
  verifySameOrigin,
  verifySessionToken,
} from "./cookie-token"
import { findUserById, toPublicUser } from "./data"
import { getRoleHomePath } from "./format"
import type { PublicUser, UserRole } from "./types"

export interface AuthContext {
  user: PublicUser
}

export async function getServerAuth(): Promise<AuthContext | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  const payload = await verifySessionToken(token)
  if (!payload) return null
  const user = findUserById(payload.userId)
  if (!user || user.status !== "active") return null
  return { user: toPublicUser(user) }
}

export async function requirePageRole(allowedRoles: UserRole[]): Promise<AuthContext> {
  const auth = await getServerAuth()
  if (!auth) {
    redirect("/")
  }
  if (!allowedRoles.includes(auth.user.role)) {
    redirect(getRoleHomePath(auth.user.role))
  }
  return auth
}

export async function requireApiRole(
  allowedRoles: UserRole[],
  req?: NextRequest,
): Promise<{ auth: AuthContext; errorResponse?: never } | { auth?: never; errorResponse: NextResponse }> {
  if (req && !verifySameOrigin(req)) {
    return {
      errorResponse: NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 }),
    }
  }
  const auth = await getServerAuth()
  if (!auth) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    }
  }
  if (!allowedRoles.includes(auth.user.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden: insufficient role permissions" },
        { status: 403 },
      ),
    }
  }
  return { auth }
}
