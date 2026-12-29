import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { addAudit, getStore, nextId } from "@/lib/starvalue/data"
import { buildRepaymentSchedule, calculateMonthlyPayment } from "@/lib/starvalue/format"
import type { Loan } from "@/lib/starvalue/types"

const createLoanSchema = z.object({
  productId: z.string().min(1),
  principalKES: z.number().finite().positive().max(5_000_000),
  tenureMonths: z.number().int().min(1).max(36),
  frequency: z.enum(["weekly", "monthly"]).optional(),
  purpose: z.string().trim().min(3).max(240),
  borrowerId: z.string().optional(),
  businessPhotoUrl: z.string().max(4_000_000).optional(),
  businessGps: z
    .object({
      lat: z.number().finite().min(-90).max(90),
      lng: z.number().finite().min(-180).max(180),
      accuracyMeters: z.number().finite().nonnegative().optional(),
      capturedAt: z.string().optional(),
    })
    .optional()
    .nullable(),
  collateral: z
    .object({
      type: z.string().trim().max(80),
      description: z.string().trim().max(300),
      estimatedValueKES: z.number().finite().nonnegative().optional(),
      photoUrl: z.string().max(4_000_000).optional(),
    })
    .optional(),
  guarantor: z
    .object({
      name: z.string().trim().max(80),
      phone: z.string().trim().max(24),
      nationalId: z.string().trim().max(24).optional(),
      relationship: z.string().trim().max(60).optional(),
    })
    .optional(),
})

export async function GET(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const store = getStore()

  const statusFilter = req.nextUrl.searchParams.get("status")
  let list = store.loans

  if (user.role === "loan_manager") {
    list = list.filter((l) => l.managerId === user.id)
  } else if (user.role === "borrower") {
    list = list.filter((l) => l.borrowerId === user.id)
  }

  if (statusFilter && statusFilter !== "all") {
    list = list.filter((l) => l.status === statusFilter)
  }

  const enriched = list
    .map((l) => {
      const borrower = store.users.find((u) => u.id === l.borrowerId)
      const manager = store.users.find((u) => u.id === l.managerId)
      const branch = l.branchId ? store.branches.find((b) => b.id === l.branchId) : undefined
      return {
        ...l,
        borrowerName: borrower?.name || "Borrower",
        borrowerPhone: borrower?.phone || "",
        borrowerCounty: borrower?.county || "",
        borrowerKyc: borrower?.kycStatus || "unverified",
        managerName: manager?.name || "Unassigned",
        branchName: branch?.name || "Unassigned Branch",
      }
    })
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())

  return NextResponse.json({
    loans: enriched,
    products: store.products.filter((p) => p.active),
  })
}

export async function POST(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const store = getStore()

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = createLoanSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide valid loan product, amount, tenure, and purpose." },
      { status: 400 },
    )
  }

  const d = parsed.data
  const product = store.products.find((p) => p.id === d.productId && p.active)
  if (!product) {
    return NextResponse.json({ error: "Selected loan product is unavailable." }, { status: 404 })
  }

  if (d.principalKES < product.minAmountKES || d.principalKES > product.maxAmountKES) {
    return NextResponse.json(
      {
        error: `Amount for ${product.name} must be between KES ${product.minAmountKES.toLocaleString("en-KE")} and KES ${product.maxAmountKES.toLocaleString("en-KE")}.`,
      },
      { status: 400 },
    )
  }

  if (d.tenureMonths < product.minTenureMonths || d.tenureMonths > product.maxTenureMonths) {
    return NextResponse.json(
      {
        error: `Tenure for ${product.name} must be ${product.minTenureMonths} to ${product.maxTenureMonths} months.`,
      },
      { status: 400 },
    )
  }

  const targetBorrowerId = user.role === "borrower" ? user.id : d.borrowerId || ""
  const borrower = store.users.find((u) => u.id === targetBorrowerId && u.role === "borrower")
  if (!borrower) {
    return NextResponse.json({ error: "Select a valid borrower." }, { status: 400 })
  }

  if (user.role === "loan_manager" && borrower.assignedManagerId !== user.id) {
    return NextResponse.json(
      { error: "You can only originate loans for your assigned borrowers." },
      { status: 403 },
    )
  }

  const calc = calculateMonthlyPayment(d.principalKES, product.interestRateAnnual, d.tenureMonths)
  const nowIso = new Date().toISOString()
  const codeNum = store.sequence + 1
  const id = nextId("ln")

  const loan: Loan = {
    id,
    code: `SV-2026-${codeNum}`,
    borrowerId: borrower.id,
    managerId:
      borrower.assignedManagerId ||
      (user.role === "loan_manager"
        ? user.id
        : store.users.find((u) => u.role === "loan_manager")?.id || "usr-mgr-1"),
    branchId: borrower.branchId ?? null,
    productId: product.id,
    productName: product.name,
    principalKES: Math.round(d.principalKES),
    interestRateAnnual: product.interestRateAnnual,
    tenureMonths: d.tenureMonths,
    frequency: d.frequency || product.frequency || "monthly",
    monthlyPaymentKES: calc.monthlyKES,
    totalPayableKES: calc.totalKES,
    amountRepaidKES: 0,
    outstandingKES: calc.totalKES,
    purpose: d.purpose,
    businessPhotoUrl: d.businessPhotoUrl,
    businessGps: d.businessGps
      ? { ...d.businessGps, capturedAt: d.businessGps.capturedAt || nowIso }
      : undefined,
    collateral: d.collateral,
    guarantor: d.guarantor,
    status: "pending",
    appliedAt: nowIso,
    overdueDays: 0,
    turnaroundHours: 4,
    schedule: buildRepaymentSchedule(
      Math.round(d.principalKES),
      product.interestRateAnnual,
      d.tenureMonths,
      nowIso,
      0,
      0,
    ),
  }

  store.loans.unshift(loan)
  addAudit({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: "Loan Application Submitted",
    target: loan.code,
    detail: `${borrower.name} requested KES ${loan.principalKES.toLocaleString("en-KE")} (${product.name}).`,
  })

  return NextResponse.json({ loan }, { status: 201 })
}
