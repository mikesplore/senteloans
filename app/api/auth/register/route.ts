import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySameOrigin,
} from "@/lib/starvalue/cookie-token"
import {
  addAudit,
  findUserByEmail,
  getStore,
  hashPassword,
  nextId,
  toPublicUser,
} from "@/lib/starvalue/data"
import { normalizeMpesaPhone } from "@/lib/starvalue/format"
import type { User } from "@/lib/starvalue/types"

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(9).max(20),
  nationalId: z.string().trim().min(6).max(16).optional(),
  county: z.string().trim().min(2).max(40).optional(),
  branchId: z.string().trim().optional(),
  occupation: z.string().trim().max(60).optional(),
  password: z.string().min(6).max(128),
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

  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check all fields. Password must be at least 6 characters." },
      { status: 400 },
    )
  }

  if (findUserByEmail(parsed.data.email)) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    )
  }

  const normalizedPhone = normalizeMpesaPhone(parsed.data.phone)
  if (!normalizedPhone) {
    return NextResponse.json(
      { error: "Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678)." },
      { status: 400 },
    )
  }

  const store = getStore()
  const branch =
    store.branches.find((b) => b.id === parsed.data.branchId) || store.branches[0]
  const manager =
    store.users.find((u) => u.role === "loan_manager" && u.branchId === branch.id && u.status === "active") ||
    store.users.find((u) => u.role === "loan_manager" && u.status === "active")

  // Self-registration strictly creates borrower accounts only
  const user: User = {
    id: nextId("usr-bor"),
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: `+${normalizedPhone}`,
    passwordHash: hashPassword(parsed.data.password),
    role: "borrower",
    branchId: branch.id,
    nationalId: parsed.data.nationalId || "",
    county: parsed.data.county || branch.county,
    occupation: parsed.data.occupation || "Member",
    monthlyIncome: 0,
    status: "active",
    kycStatus: parsed.data.nationalId ? "pending" : "unverified",
    assignedManagerId: manager?.id,
    savingsBalance: 0,
    sharesBalance: 0,
    joinedAt: new Date().toISOString(),
    avatarTone: "bg-[#143055] text-white",
  }

  store.users.push(user)
  addAudit({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: "Borrower Registered",
    target: branch.name,
    detail: `New borrower assigned to ${manager?.name || "Branch Queue"}.`,
  })

  const token = await signSessionToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    branchId: user.branchId,
  })

  const res = NextResponse.json(
    { user: toPublicUser(user), redirectTo: "/borrower" },
    { status: 201 },
  )
  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req))
  return res
}
