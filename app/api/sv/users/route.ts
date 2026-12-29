import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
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

const gpsSchema = z
  .object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
    accuracyMeters: z.number().finite().nonnegative().optional(),
    capturedAt: z.string().optional(),
  })
  .optional()
  .nullable()

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  firstName: z.string().trim().min(1).max(50).optional(),
  surname: z.string().trim().min(1).max(50).optional(),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  phone: z.string().trim().min(9).max(20),
  altPhones: z.array(z.string().trim().max(24)).max(5).optional(),
  role: z.enum(["admin", "loan_manager", "borrower"]).default("borrower"),
  branchId: z.string().trim().nullable().optional(),
  nationalId: z.string().trim().max(24).optional(),
  dateOfBirth: z.string().trim().max(20).optional(),
  country: z.string().trim().max(40).optional(),
  location: z.string().trim().max(80).optional(),
  areaOfResidence: z.string().trim().max(80).optional(),
  landmarkNote: z.string().trim().max(500).optional(),
  gps: gpsSchema,
  county: z.string().trim().max(40).optional(),
  occupation: z.string().trim().max(80).optional(),
  businessName: z.string().trim().max(100).optional(),
  businessLocation: z.string().trim().max(100).optional(),
  businessPhotoUrl: z.string().max(4_000_000).optional(),
  employerName: z.string().trim().max(100).optional(),
  hrContact: z.string().trim().max(80).optional(),
  monthlyIncome: z.number().finite().nonnegative().optional(),
  payslipUrl: z.string().max(4_000_000).optional(),
  registrationFeeKES: z.number().finite().nonnegative().max(100_000).optional(),
  emergencyContactName: z.string().trim().max(80).optional(),
  emergencyContactPhone: z.string().trim().max(24).optional(),
  nextOfKinName: z.string().trim().max(80).optional(),
  nextOfKinPhone: z.string().trim().max(24).optional(),
  nextOfKinRelationship: z.string().trim().max(60).optional(),
  nextOfKinPhotoUrl: z.string().max(4_000_000).optional(),
  nextOfKinIdFrontUrl: z.string().max(4_000_000).optional(),
  nextOfKinIdBackUrl: z.string().max(4_000_000).optional(),
  borrowerPhotoUrl: z.string().max(4_000_000).optional(),
  nationalIdAttachmentUrl: z.string().max(4_000_000).optional(),
  notes: z.string().trim().max(1000).optional(),
  monthlyTargetKES: z.number().finite().nonnegative().max(50_000_000).optional(),
  assignedManagerId: z.string().optional(),
  password: z.string().min(6).max(128).optional(),
})

export async function GET(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const store = getStore()

  const roleFilter = req.nextUrl.searchParams.get("role")
  const query = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase()
  let list = store.users

  if (user.role === "loan_manager") {
    list = list.filter((u) => u.role === "borrower" && u.assignedManagerId === user.id)
  } else if (roleFilter && roleFilter !== "all") {
    list = list.filter((u) => u.role === roleFilter)
  }

  if (query) {
    const qDigits = query.replace(/\D/g, "")
    list = list.filter((u) => {
      const nameMatch = u.name.toLowerCase().includes(query)
      const phoneMatch =
        u.phone.toLowerCase().includes(query) ||
        (qDigits.length >= 3 && u.phone.replace(/\D/g, "").includes(qDigits))
      const idMatch = (u.nationalId || "").toLowerCase().includes(query)
      const codeMatch = (u.clientCode || "").toLowerCase().includes(query)
      const bizMatch = (u.businessName || "").toLowerCase().includes(query)
      return nameMatch || phoneMatch || idMatch || codeMatch || bizMatch
    })
  }

  const enriched = list.map((u, idx) => {
    const pub = toPublicUser(u)
    const branch = u.branchId ? store.branches.find((b) => b.id === u.branchId) : undefined
    const manager = u.assignedManagerId
      ? store.users.find((m) => m.id === u.assignedManagerId)
      : undefined
    const userLoans = store.loans.filter((l) =>
      u.role === "loan_manager" ? l.managerId === u.id : l.borrowerId === u.id,
    )
    const outstandingKES = userLoans
      .filter((l) => l.status === "active" || l.status === "overdue")
      .reduce((s, l) => s + l.outstandingKES, 0)
    return {
      ...pub,
      clientCode: u.clientCode || String(12600 + idx),
      branchName: branch?.name || "Unassigned Branch",
      managerName: manager?.name || null,
      loansCount: userLoans.length,
      outstandingKES,
      hasOverdue: userLoans.some((l) => l.status === "overdue"),
    }
  })

  return NextResponse.json({
    users: enriched,
    branches: store.branches,
    managers: store.users
      .filter((u) => u.role === "loan_manager")
      .map((m) => ({ id: m.id, name: m.name, branchId: m.branchId })),
  })
}

export async function POST(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager"], req)
  if (gate.errorResponse) return gate.errorResponse
  const actor = gate.auth.user
  const store = getStore()

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = createUserSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Check all required fields and try again." }, { status: 400 })
  }

  const d = parsed.data
  const fullName =
    d.name?.trim() || [d.firstName, d.surname].filter(Boolean).join(" ").trim()
  if (!fullName || fullName.length < 2) {
    return NextResponse.json({ error: "First name and surname are required." }, { status: 400 })
  }

  const role = actor.role === "loan_manager" ? "borrower" : d.role
  const normalizedPhone = normalizeMpesaPhone(d.phone)
  if (!normalizedPhone) {
    return NextResponse.json(
      { error: "Enter a valid Kenyan phone number (e.g. 0712 345 678)." },
      { status: 400 },
    )
  }

  const emailValue = d.email?.trim()
    ? d.email.trim().toLowerCase()
    : `borrower.${normalizedPhone}@no-portal.starvalue.local`

  if (d.email?.trim() && findUserByEmail(emailValue)) {
    return NextResponse.json({ error: "Email address is already registered." }, { status: 409 })
  }

  const requestedBranchId = actor.role === "loan_manager" ? actor.branchId : d.branchId ?? null
  const branch = requestedBranchId
    ? store.branches.find((b) => b.id === requestedBranchId) || null
    : null

  const assignedManagerId =
    role === "borrower"
      ? actor.role === "loan_manager"
        ? actor.id
        : d.assignedManagerId ||
          store.users.find((u) => u.role === "loan_manager" && u.branchId === branch?.id)?.id ||
          store.users.find((u) => u.role === "loan_manager")?.id
      : undefined

  const clientNum = 12600 + store.users.length
  const newUser: User = {
    id: nextId(role === "admin" ? "usr-adm" : role === "loan_manager" ? "usr-mgr" : "usr-bor"),
    clientCode: role === "borrower" ? String(clientNum) : undefined,
    name: fullName,
    firstName: d.firstName || fullName.split(" ")[0],
    surname: d.surname || fullName.split(" ").slice(1).join(" "),
    email: emailValue,
    phone: `+${normalizedPhone}`,
    altPhones: d.altPhones?.filter(Boolean),
    passwordHash: hashPassword(d.password || "StarValue@2026"),
    role,
    branchId: branch?.id ?? null,
    nationalId: d.nationalId || "",
    dateOfBirth: d.dateOfBirth,
    country: d.country || "Kenya",
    location: d.location,
    areaOfResidence: d.areaOfResidence,
    landmarkNote: d.landmarkNote,
    gps: d.gps
      ? { ...d.gps, capturedAt: d.gps.capturedAt || new Date().toISOString() }
      : undefined,
    county: d.county || branch?.county || "Nairobi",
    occupation: d.occupation || d.businessName || (role === "loan_manager" ? "Loan Officer" : "Borrower"),
    businessName: d.businessName,
    businessLocation: d.businessLocation,
    businessPhotoUrl: d.businessPhotoUrl,
    employerName: d.employerName,
    hrContact: d.hrContact,
    monthlyIncome: d.monthlyIncome ?? 0,
    payslipUrl: d.payslipUrl,
    registrationFeeKES: d.registrationFeeKES ?? 200,
    emergencyContactName: d.emergencyContactName,
    emergencyContactPhone: d.emergencyContactPhone,
    nextOfKinName: d.nextOfKinName,
    nextOfKinPhone: d.nextOfKinPhone,
    nextOfKinRelationship: d.nextOfKinRelationship,
    nextOfKinPhotoUrl: d.nextOfKinPhotoUrl,
    nextOfKinIdFrontUrl: d.nextOfKinIdFrontUrl,
    nextOfKinIdBackUrl: d.nextOfKinIdBackUrl,
    borrowerPhotoUrl: d.borrowerPhotoUrl,
    nationalIdAttachmentUrl: d.nationalIdAttachmentUrl,
    notes: d.notes,
    hasPortalAccess: role !== "borrower" && Boolean(d.email?.trim()),
    monthlyTargetKES: role === "loan_manager" ? d.monthlyTargetKES || 900000 : undefined,
    status: "active",
    kycStatus: role === "borrower" ? (d.nationalId ? "pending" : "unverified") : "verified",
    assignedManagerId,
    savingsBalance: role === "borrower" ? 0 : undefined,
    sharesBalance: role === "borrower" ? 0 : undefined,
    joinedAt: new Date().toISOString(),
    avatarTone: "bg-[#0E4D45] text-white",
  }

  store.users.push(newUser)
  addAudit({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: role === "borrower" ? "Onboarded Borrower" : "Created Staff Account",
    target: newUser.name,
    detail: `Added as ${role === "loan_manager" ? "Loan Officer" : role} at ${branch?.name || "Unassigned Branch"}.`,
  })

  return NextResponse.json({ user: toPublicUser(newUser) }, { status: 201 })
}
