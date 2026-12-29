import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { addAudit, getStore, toPublicUser } from "@/lib/starvalue/data"
import { normalizeMpesaPhone } from "@/lib/starvalue/format"

const patchUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(9).max(20).optional(),
  county: z.string().trim().max(40).optional(),
  location: z.string().trim().max(80).optional(),
  areaOfResidence: z.string().trim().max(80).optional(),
  landmarkNote: z.string().trim().max(500).optional(),
  businessName: z.string().trim().max(100).optional(),
  businessLocation: z.string().trim().max(100).optional(),
  occupation: z.string().trim().max(80).optional(),
  nationalId: z.string().trim().max(24).optional(),
  notes: z.string().trim().max(1000).optional(),
  gps: z
    .object({
      lat: z.number().finite().min(-90).max(90),
      lng: z.number().finite().min(-180).max(180),
      accuracyMeters: z.number().finite().nonnegative().optional(),
      capturedAt: z.string().optional(),
    })
    .optional(),
  role: z.enum(["admin", "loan_manager", "borrower"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
  branchId: z.string().trim().nullable().optional(),
  assignedManagerId: z.string().trim().optional(),
  monthlyTargetKES: z.number().finite().nonnegative().max(50_000_000).optional(),
  kycStatus: z.enum(["verified", "pending", "unverified"]).optional(),
})

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const actor = gate.auth.user
  const { id } = await context.params
  const store = getStore()

  const target = store.users.find((u) => u.id === id)
  if (!target) {
    return NextResponse.json({ error: "Borrower not found" }, { status: 404 })
  }
  if (actor.role === "borrower" && actor.id !== target.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  if (
    actor.role === "loan_manager" &&
    actor.id !== target.id &&
    !(target.role === "borrower" && target.assignedManagerId === actor.id)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const branch = target.branchId ? store.branches.find((b) => b.id === target.branchId) : undefined
  const manager = target.assignedManagerId
    ? store.users.find((m) => m.id === target.assignedManagerId)
    : undefined
  const loans = store.loans
    .filter((l) => l.borrowerId === target.id)
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
  const transactions = store.transactions
    .filter((t) => t.borrowerId === target.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 15)

  return NextResponse.json({
    user: {
      ...toPublicUser(target),
      clientCode: target.clientCode || String(12590 + Math.max(0, store.users.indexOf(target))),
      branchName: branch?.name || "Unassigned Branch",
      managerName: manager?.name || "Unassigned",
      managerPhone: manager?.phone || "",
    },
    loans,
    transactions,
  })
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const actor = gate.auth.user
  const { id } = await context.params
  const store = getStore()

  const target = store.users.find((u) => u.id === id)
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = patchUserSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 })
  }

  const isSelf = actor.id === target.id
  if (actor.role === "borrower" && !isSelf) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  if (
    actor.role === "loan_manager" &&
    !isSelf &&
    !(target.role === "borrower" && target.assignedManagerId === actor.id)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const d = parsed.data
  if (d.name) target.name = d.name
  if (d.phone) {
    const norm = normalizeMpesaPhone(d.phone)
    if (!norm) {
      return NextResponse.json({ error: "Invalid Kenyan phone number." }, { status: 400 })
    }
    target.phone = `+${norm}`
  }
  if (d.county !== undefined) target.county = d.county
  if (d.location !== undefined) target.location = d.location
  if (d.areaOfResidence !== undefined) target.areaOfResidence = d.areaOfResidence
  if (d.landmarkNote !== undefined) target.landmarkNote = d.landmarkNote
  if (d.businessName !== undefined) target.businessName = d.businessName
  if (d.businessLocation !== undefined) target.businessLocation = d.businessLocation
  if (d.occupation !== undefined) target.occupation = d.occupation
  if (d.notes !== undefined) target.notes = d.notes
  if (d.gps) {
    target.gps = { ...d.gps, capturedAt: d.gps.capturedAt || new Date().toISOString() }
  }
  if (d.nationalId !== undefined) {
    target.nationalId = d.nationalId
    if (isSelf && target.kycStatus === "unverified" && d.nationalId.length >= 6) {
      target.kycStatus = "pending"
    }
  }

  if ((actor.role === "admin" || actor.role === "loan_manager") && d.kycStatus) {
    target.kycStatus = d.kycStatus
    addAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: "Updated KYC Status",
      target: target.name,
      detail: `Set KYC verification status to ${d.kycStatus}.`,
    })
  }

  if (actor.role === "admin") {
    if (d.role && !isSelf) target.role = d.role
    if (d.status && !isSelf) target.status = d.status
    if (d.branchId === null) {
      target.branchId = null
    } else if (d.branchId && store.branches.some((b) => b.id === d.branchId)) {
      target.branchId = d.branchId
    }
    if (d.assignedManagerId !== undefined) {
      target.assignedManagerId = d.assignedManagerId || undefined
    }
    if (d.monthlyTargetKES !== undefined) {
      target.monthlyTargetKES = d.monthlyTargetKES
    }
    if (d.role || d.status || d.monthlyTargetKES !== undefined) {
      addAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: "Updated Account Settings",
        target: target.name,
        detail: `Role: ${target.role === "loan_manager" ? "Loan Officer" : target.role}, Status: ${target.status}.`,
      })
    }
  }

  return NextResponse.json({ user: toPublicUser(target) })
}
