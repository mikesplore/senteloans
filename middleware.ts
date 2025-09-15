import { NextResponse, type NextRequest } from "next/server"

// Paths to protect
const ADMIN_PREFIX = "/admin"
const ADMIN_LOGIN = "/admin-login"

function isAdminRoute(pathname: string) {
  if (!pathname.startsWith(ADMIN_PREFIX)) return false
  // allow the admin login route to pass through middleware without protection
  if (pathname === ADMIN_LOGIN || pathname.startsWith(`${ADMIN_LOGIN}/`)) return false
  return true
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl

  // Only run protection on admin routes
  if (!isAdminRoute(pathname)) {
    return NextResponse.next()
  }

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
    url.pathname = ADMIN_LOGIN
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
  ],
}
