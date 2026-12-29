import type { NextRequest } from "next/server"
import type { SessionPayload, UserRole } from "./types"

export const SESSION_COOKIE_NAME = "sv_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

declare global {
  // eslint-disable-next-line no-var
  var __svRuntimeSessionSecret: string | undefined
}

function getSecret(): string {
  const fromEnv = process.env.SESSION_SECRET
  if (fromEnv && fromEnv.length >= 16) return fromEnv
  if (!globalThis.__svRuntimeSessionSecret) {
    const bytes = new Uint8Array(32)
    crypto.getRandomValues(bytes)
    let hex = ""
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, "0")
    }
    globalThis.__svRuntimeSessionSecret = hex
  }
  return globalThis.__svRuntimeSessionSecret
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  const b64 = typeof btoa === "function" ? btoa(binary) : Buffer.from(bytes).toString("base64")
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function base64UrlToBytes(input: string): Uint8Array {
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/")
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4)
  if (typeof atob === "function") {
    const binary = atob(padded)
    const out = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i)
    }
    return out
  }
  return new Uint8Array(Buffer.from(padded, "base64"))
}

async function importHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder()
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  )
}

export async function signSessionToken(
  user: { id: string; email: string; name: string; role: UserRole; branchId: string | null },
): Promise<string> {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    branchId: user.branchId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const enc = new TextEncoder()
  const body = bytesToBase64Url(enc.encode(JSON.stringify(payload)))
  const key = await importHmacKey()
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body)))
  return `${body}.${bytesToBase64Url(sig)}`
}

export function decodeSessionPayloadUnverified(token?: string | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null
  const parts = token.split(".")
  if (parts.length !== 2) return null
  const [body, sigB64] = parts
  if (!body || !sigB64) return null
  try {
    const decoded = new TextDecoder().decode(base64UrlToBytes(body))
    const payload = JSON.parse(decoded) as SessionPayload
    if (!payload?.userId || !payload?.role || !payload?.exp) return null
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    if (payload.role !== "admin" && payload.role !== "loan_manager" && payload.role !== "borrower") {
      return null
    }
    return payload
  } catch {
    return null
  }
}

export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null
  const parts = token.split(".")
  if (parts.length !== 2) return null
  const [body, sigB64] = parts
  if (!body || !sigB64) return null

  try {
    const enc = new TextEncoder()
    const key = await importHmacKey()
    const sigBytes = base64UrlToBytes(sigB64)
    const sigCopy = new Uint8Array(sigBytes.length)
    sigCopy.set(sigBytes)
    const ok = await crypto.subtle.verify("HMAC", key, sigCopy, enc.encode(body))
    if (!ok) return null

    return decodeSessionPayloadUnverified(token)
  } catch {
    return null
  }
}

export function getSessionCookieOptions(req?: Request) {
  const forwardedProto = req?.headers.get("x-forwarded-proto") || ""
  const host = req?.headers.get("x-forwarded-host") || req?.headers.get("host") || ""
  const isHttps =
    forwardedProto.includes("https") ||
    Boolean(req && new URL(req.url).protocol === "https:") ||
    process.env.NODE_ENV === "production"
  const isLocalhost = host.startsWith("localhost") || host.startsWith("127.0.0.1")

  if (isHttps || isLocalhost) {
    return {
      httpOnly: true,
      sameSite: "none" as const,
      secure: true,
      partitioned: true,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    }
  }

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: false,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  }
}

export function getClearSessionCookieOptions(req?: Request) {
  return {
    ...getSessionCookieOptions(req),
    maxAge: 0,
  }
}

export function verifySameOrigin(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return true
  }
  const customHeader = req.headers.get("x-requested-with")
  if (customHeader === "XMLHttpRequest" || customHeader === "StarValue") {
    return true
  }
  const origin = req.headers.get("origin")
  if (!origin) {
    return true
  }
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host")
  if (!host) return false
  try {
    const originUrl = new URL(origin)
    return originUrl.host === host
  } catch {
    return false
  }
}
