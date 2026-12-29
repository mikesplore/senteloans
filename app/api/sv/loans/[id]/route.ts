import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { addAudit, getStore, nextId } from "@/lib/starvalue/data"
import { buildRepaymentSchedule, generateMpesaReceipt } from "@/lib/starvalue/format"

const decisionSchema = z.object({
  action: z.enum(["approve", "reject", "disburse"]),
  note: z.string().trim().max(240).optional(),
})

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const { id } = await context.params
  const store = getStore()

  const loan = store.loans.find((l) => l.id === id)
  if (!loan) {
    return NextResponse.json({ error: "Loan not found" }, { status: 404 })
  }
  if (user.role === "borrower" && loan.borrowerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  if (user.role === "loan_manager" && loan.managerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const borrower = store.users.find((u) => u.id === loan.borrowerId)
  const manager = store.users.find((u) => u.id === loan.managerId)
  const branch = store.branches.find((b) => b.id === loan.branchId)
  const transactions = store.transactions.filter((t) => t.loanId === loan.id)

  return NextResponse.json({
    loan: {
      ...loan,
      borrowerName: borrower?.name || "Member",
      borrowerPhone: borrower?.phone || "",
      managerName: manager?.name || "Officer",
      branchName: branch?.name || "Head Office",
    },
    transactions,
  })
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireApiRole(["admin", "loan_manager"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const { id } = await context.params
  const store = getStore()

  const loan = store.loans.find((l) => l.id === id)
  if (!loan) {
    return NextResponse.json({ error: "Loan not found" }, { status: 404 })
  }
  if (user.role === "loan_manager" && loan.managerId !== user.id) {
    return NextResponse.json({ error: "Forbidden: loan is not assigned to you." }, { status: 403 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = decisionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 })
  }

  const borrower = store.users.find((u) => u.id === loan.borrowerId)
  const nowIso = new Date().toISOString()

  if (parsed.data.action === "approve") {
    if (loan.status !== "pending") {
      return NextResponse.json({ error: "Only pending loans can be approved." }, { status: 400 })
    }
    loan.status = "approved"
    loan.decidedAt = nowIso
    loan.decisionNote = parsed.data.note || "Approved for M-Pesa B2C disbursement."
    const hours = Math.max(
      2,
      Math.round((Date.now() - new Date(loan.appliedAt).getTime()) / (1000 * 60 * 60)),
    )
    loan.turnaroundHours = Math.min(hours, 48)
    addAudit({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: "Approved Loan",
      target: loan.code,
      detail: `Approved KES ${loan.principalKES.toLocaleString("en-KE")} for ${borrower?.name || "member"}.`,
    })
    return NextResponse.json({ loan })
  }

  if (parsed.data.action === "reject") {
    if (loan.status !== "pending" && loan.status !== "approved") {
      return NextResponse.json({ error: "Only pending or approved loans can be declined." }, { status: 400 })
    }
    loan.status = "rejected"
    loan.decidedAt = nowIso
    loan.outstandingKES = 0
    loan.decisionNote = parsed.data.note || "Declined during credit review."
    addAudit({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: "Declined Loan",
      target: loan.code,
      detail: loan.decisionNote,
    })
    return NextResponse.json({ loan })
  }

  // Disburse via M-Pesa B2C
  if (loan.status !== "approved") {
    return NextResponse.json({ error: "Loan must be approved before disbursement." }, { status: 400 })
  }

  const mpesaReceipt = generateMpesaReceipt()
  loan.status = "active"
  loan.disbursedAt = nowIso
  loan.schedule = buildRepaymentSchedule(
    loan.principalKES,
    loan.interestRateAnnual,
    loan.tenureMonths,
    nowIso,
    0,
    0,
  )
  loan.nextDueDate = loan.schedule[0]?.dueDate
  loan.overdueDays = 0

  const tx = {
    id: nextId("tx"),
    reference: `TX-2026-${store.sequence}`,
    mpesaReceipt,
    loanId: loan.id,
    loanCode: loan.code,
    borrowerId: loan.borrowerId,
    borrowerName: borrower?.name || "Member",
    managerId: loan.managerId,
    branchId: loan.branchId,
    type: "loan_disbursement" as const,
    method: "M-Pesa" as const,
    amountKES: loan.principalKES,
    phone: borrower?.phone || "+254712345678",
    status: "completed" as const,
    createdAt: nowIso,
    note: "M-Pesa B2C Loan Disbursement",
  }
  store.transactions.unshift(tx)

  addAudit({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: "Disbursed via M-Pesa B2C",
    target: loan.code,
    detail: `Sent KES ${loan.principalKES.toLocaleString("en-KE")} to ${borrower?.phone || "borrower"} (${mpesaReceipt}).`,
  })

  return NextResponse.json({ loan, transaction: tx })
}
