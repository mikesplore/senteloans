import { NextResponse, type NextRequest } from "next/server"

// Paths to protect
const ADMIN_PREFIX = "/admin"
const ADMIN_LOGIN = "/admin-login"
const INSTITUTION_LOGIN = "/login"
const INSTITUTION_PROTECTED_PREFIXES = [
  "/dashboard",
  "/settings",
  "/users",
  "/loans",
  "/transactions",
  "/savings",
  "/reports",
]

function isAdminRoute(pathname: string) {
  if (!pathname.startsWith(ADMIN_PREFIX)) return false
  // allow the admin login route to pass through middleware without protection
  if (pathname === ADMIN_LOGIN || pathname.startsWith(`${ADMIN_LOGIN}/`)) return false
  return true
}

function isInstitutionProtectedRoute(pathname: string) {
  if (pathname === INSTITUTION_LOGIN || pathname.startsWith(`${INSTITUTION_LOGIN}/`)) return false
  return INSTITUTION_PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl

  const isAdmin = isAdminRoute(pathname)
  const isInstitution = isInstitutionProtectedRoute(pathname)
  if (!isAdmin && !isInstitution) return NextResponse.next()

  // Very permissive check: if any known Supabase auth cookie exists, allow the request.
  // This avoids false negatives caused by edge runtime/network hiccups.
  const cookies = req.cookies.getAll()
  const hasSbCookie = cookies.some((c) =>
    /^sb-.*-(access|refresh)-token$/.test(c.name) || // separate tokens format
    /^sb-.*-auth-token$/.test(c.name) ||             // unified auth cookie format (e.g., sb-<project-ref>-auth-token)
    c.name === "sb-access-token" ||
    c.name === "sb-refresh-token" ||
    c.name === "supabase-auth-token"
  )

  if (!hasSbCookie) {
    const url = req.nextUrl.clone()
    url.pathname = isAdmin ? ADMIN_LOGIN : INSTITUTION_LOGIN
    url.search = `?redirect=${encodeURIComponent(`${pathname}${search || ""}`)}`
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/admin/:path*",
    // Let the login page bypass (explicitly handled in isAdminRoute)
    // We still include /admin-login in matcher so the middleware file is evaluated early for these paths
    "/admin-login",
    // Institution protected sections
    "/login",
    "/dashboard",
    "/settings",
    "/users/:path*",
    "/loans/:path*",
    "/transactions/:path*",
    "/savings/:path*",
    "/reports/:path*",
  ],
}
