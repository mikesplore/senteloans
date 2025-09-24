import { NextResponse, type NextRequest } from "next/server"

// Paths to protect
const ADMIN_PREFIX = "/admin"
const ADMIN_LOGIN = "/admin-login"
const INSTITUTION_LOGIN = "/login"
const CLIENT_PREFIX = "/client-portal"
const CLIENT_LOGIN = "/client-login"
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

function isClientProtectedRoute(pathname: string) {
  // Only protect the actual portal, not the login page
  return pathname === CLIENT_PREFIX || pathname.startsWith(`${CLIENT_PREFIX}/`)
}

function getUserRoleFromCookies(all: Array<{ name: string; value: string }>): string | null {
  // Prefer the unified auth cookie: sb-<project-ref>-auth-token
  const authCookie = all.find((c) => /^sb-.*-auth-token$/.test(c.name))
  if (!authCookie?.value) return null
  try {
    const raw = authCookie.value.startsWith("base64-") ? authCookie.value.slice("base64-".length) : authCookie.value
    const json = atob(raw)
    const payload = JSON.parse(json)
    // Supabase token shape includes `user.user_metadata.role` when set
    const role = payload?.user?.user_metadata?.role || payload?.user_metadata?.role || null
    return typeof role === "string" ? role : null
  } catch {
    return null
  }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl

  const isAdmin = isAdminRoute(pathname)
  const isInstitution = isInstitutionProtectedRoute(pathname)
  const isClientProtected = isClientProtectedRoute(pathname)
  const isClientLogin = pathname === CLIENT_LOGIN || pathname.startsWith(`${CLIENT_LOGIN}/`)
  if (!isAdmin && !isInstitution && !isClientProtected && !isClientLogin) return NextResponse.next()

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

  const role = getUserRoleFromCookies(cookies)

  if (!hasSbCookie) {
    // Allow auth pages without redirect when unauthenticated
    if (isClientLogin) return NextResponse.next()
    const url = req.nextUrl.clone()
    url.pathname = isAdmin ? ADMIN_LOGIN : INSTITUTION_LOGIN
    url.search = `?redirect=${encodeURIComponent(`${pathname}${search || ""}`)}`
    return NextResponse.redirect(url)
  }

  // Role-based routing hardening
  if (isInstitution) {
    // Block clients from institution routes
    if (role === "client") {
      const url = req.nextUrl.clone()
      url.pathname = CLIENT_PREFIX
      url.search = ""
      return NextResponse.redirect(url)
    }
  }

  if (isClientProtected) {
    // Block staff/admin from client routes
    if (role !== "client") {
      const url = req.nextUrl.clone()
      url.pathname = "/dashboard"
      url.search = ""
      return NextResponse.redirect(url)
    }
  }

  // If hitting client login while already authenticated, route by role
  if (isClientLogin) {
    const url = req.nextUrl.clone()
    if (role === "client") {
      url.pathname = CLIENT_PREFIX
    } else {
      url.pathname = "/dashboard"
    }
    url.search = ""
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
    // Client portal and login
    "/client-login",
    "/client-portal/:path*",
  ],
}
