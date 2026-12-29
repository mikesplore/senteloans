import { NextResponse, type NextRequest } from "next/server"
import { decodeSessionPayloadUnverified, SESSION_COOKIE_NAME } from "@/lib/starvalue/cookie-token"
import { getRoleHomePath } from "@/lib/starvalue/format"

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value
  const payload = decodeSessionPayloadUnverified(token)

  // Legacy redirects
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const url = req.nextUrl.clone()
    url.pathname = payload ? getRoleHomePath(payload.role) : "/"
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (pathname === "/client-portal" || pathname.startsWith("/client-portal/")) {
    const url = req.nextUrl.clone()
    url.pathname = payload
      ? payload.role === "borrower"
        ? "/borrower"
        : getRoleHomePath(payload.role)
      : "/"
    url.search = ""
    return NextResponse.redirect(url)
  }

  // Require session on role portals
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/")
  const isManager = pathname === "/manager" || pathname.startsWith("/manager/")
  const isBorrower = pathname === "/borrower" || pathname.startsWith("/borrower/")

  if (!isAdmin && !isManager && !isBorrower) {
    return NextResponse.next()
  }

  if (!payload) {
    const url = req.nextUrl.clone()
    url.pathname = "/"
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (isAdmin && payload.role !== "admin") {
    const url = req.nextUrl.clone()
    url.pathname = getRoleHomePath(payload.role)
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (isManager && payload.role === "borrower") {
    const url = req.nextUrl.clone()
    url.pathname = "/borrower"
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (isBorrower && payload.role !== "borrower") {
    const url = req.nextUrl.clone()
    url.pathname = getRoleHomePath(payload.role)
    url.search = ""
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/client-login",
    "/admin-login",
    "/dashboard/:path*",
    "/client-portal/:path*",
    "/admin/:path*",
    "/manager/:path*",
    "/borrower/:path*",
  ],
}
