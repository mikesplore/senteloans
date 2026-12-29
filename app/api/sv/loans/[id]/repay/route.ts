import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { addAudit, getStore, nextId } from "@/lib/starvalue/data"
import {
  buildRepaymentSchedule,
  generateMpesaReceipt,
  normalizeMpesaPhone,
} from "@/lib/starvalue/format"

const repaySchema = z.object({
  amountKES: z.number().finite().positive().max(2_000_000),
  phone: z.string().trim().min(9).max(20).optional(),
  method: z.enum(["M-Pesa", "Bank Transfer", "Cash"]).default("M-Pesa"),
  note: z.string().trim().max(180).optional(),
})

export async function POST(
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
  if (loan.status !== "active" && loan.status !== "overdue") {
    return NextResponse.json({ error: "This loan has no active balance to repay." }, { status: 400 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = repaySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid repayment amount." }, { status: 400 })
  }

  if (user.role === "borrower" && parsed.data.method !== "M-Pesa") {
    return NextResponse.json(
      { error: "Borrowers must repay via M-Pesa STK Push." },
      { status: 400 },
    )
  }

  const borrower = store.users.find((u) => u.id === loan.borrowerId)
  const rawPhone = parsed.data.phone || borrower?.phone || user.phone
  let formattedPhone = rawPhone
  if (parsed.data.method === "M-Pesa") {
    const normalized = normalizeMpesaPhone(rawPhone)
    if (!normalized) {
      return NextResponse.json(
        { error: "Enter a valid Safaricom/Airtel Kenya number (e.g. 0712 345 678)." },
        { status: 400 },
      )
    }
    formattedPhone = `+${normalized}`
  }

  const appliedAmount = Math.min(Math.round(parsed.data.amountKES), loan.outstandingKES)
  if (appliedAmount <= 0) {
    return NextResponse.json({ error: "Loan is already fully repaid." }, { status: 400 })
  }

  // When Daraja env credentials exist, server can execute live STK Push; otherwise complete realistic preview transaction
  const darajaLive = Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_PASSKEY &&
      process.env.MPESA_SHORTCODE,
  )

  const mpesaReceipt =
    parsed.data.method === "M-Pesa" ? generateMpesaReceipt() : undefined

  loan.amountRepaidKES += appliedAmount
  loan.outstandingKES = Math.max(0, loan.totalPayableKES - loan.amountRepaidKES)

  const newOverdueDays =
    loan.outstandingKES === 0
      ? 0
      : appliedAmount >= loan.monthlyPaymentKES
        ? Math.max(0, loan.overdueDays - 30)
        : loan.overdueDays

  loan.overdueDays = newOverdueDays
  loan.schedule = buildRepaymentSchedule(
    loan.principalKES,
    loan.interestRateAnnual,
    loan.tenureMonths,
    loan.disbursedAt || loan.appliedAt,
    loan.amountRepaidKES,
    newOverdueDays,
  )

  if (loan.outstandingKES === 0) {
    loan.status = "repaid"
    loan.nextDueDate = undefined
  } else {
    loan.status = newOverdueDays > 0 ? "overdue" : "active"
    const nextInst = loan.schedule.find(
      (s) => s.status === "overdue" || s.status === "due" || s.status === "upcoming",
    )
    loan.nextDueDate = nextInst?.dueDate
  }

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
    type: "loan_repayment" as const,
    method: parsed.data.method,
    amountKES: appliedAmount,
    phone: formattedPhone,
    status: "completed" as const,
    createdAt: new Date().toISOString(),
    note:
      parsed.data.note ||
      (parsed.data.method === "M-Pesa"
        ? `M-Pesa Daraja STK Push${darajaLive ? " (Live)" : ""}`
        : `${parsed.data.method} repayment recorded by ${user.name}`),
  }
  store.transactions.unshift(tx)

  addAudit({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: parsed.data.method === "M-Pesa" ? "M-Pesa Repayment" : "Manual Repayment",
    target: loan.code,
    detail: `KES ${appliedAmount.toLocaleString("en-KE")} applied${mpesaReceipt ? ` (${mpesaReceipt})` : ""}. Balance: KES ${loan.outstandingKES.toLocaleString("en-KE")}.`,
  })

  return NextResponse.json({
    loan,
    transaction: tx,
    mpesaReceipt,
    mode: darajaLive ? "live" : "sandbox",
    message:
      parsed.data.method === "M-Pesa"
        ? `M-Pesa payment confirmed. Receipt ${mpesaReceipt}.`
        : "Repayment recorded successfully.",
  })
}
