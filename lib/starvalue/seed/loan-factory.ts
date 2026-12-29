import type { Loan, LoanProduct, User } from "../types"
import { buildRepaymentSchedule, calculateMonthlyPayment } from "../format"
import { daysAgo } from "./time"

export function buildLoan(
  users: User[],
  products: LoanProduct[],
  params: {
  id: string
  code: string
  borrowerId: string
  productId: string
  principalKES: number
  tenureMonths: number
  purpose: string
  status: Loan["status"]
  appliedDaysAgo: number
  repaidRatio: number
  overdueDays?: number
  turnaroundHours?: number
  decisionNote?: string
}): Loan {
  const borrower = users.find((u) => u.id === params.borrowerId)!
  const product = products.find((p) => p.id === params.productId)!
  const calc = calculateMonthlyPayment(params.principalKES, product.interestRateAnnual, params.tenureMonths)
  const appliedAt = daysAgo(params.appliedDaysAgo)
  const decidedAt =
    params.status !== "pending" ? daysAgo(Math.max(1, params.appliedDaysAgo - 1)) : undefined
  const disbursedAt =
    params.status === "active" || params.status === "overdue" || params.status === "repaid"
      ? daysAgo(Math.max(1, params.appliedDaysAgo - 2))
      : undefined
  const amountRepaidKES =
    params.status === "repaid"
      ? calc.totalKES
      : params.status === "pending" || params.status === "approved" || params.status === "rejected"
        ? 0
        : Math.round(calc.totalKES * params.repaidRatio)
  const outstandingKES =
    params.status === "rejected" || params.status === "repaid"
      ? 0
      : Math.max(0, calc.totalKES - amountRepaidKES)
  const schedule = buildRepaymentSchedule(
    params.principalKES,
    product.interestRateAnnual,
    params.tenureMonths,
    disbursedAt || appliedAt,
    amountRepaidKES,
    params.overdueDays || 0,
  )
  const nextInst = schedule.find((s) => s.status === "overdue" || s.status === "due" || s.status === "upcoming")

  return {
    id: params.id,
    code: params.code,
    borrowerId: borrower.id,
    managerId: borrower.assignedManagerId || "usr-mgr-1",
    branchId: borrower.branchId,
    productId: product.id,
    productName: product.name,
    principalKES: params.principalKES,
    interestRateAnnual: product.interestRateAnnual,
    tenureMonths: params.tenureMonths,
    monthlyPaymentKES: calc.monthlyKES,
    totalPayableKES: calc.totalKES,
    amountRepaidKES,
    outstandingKES,
    purpose: params.purpose,
    status: params.status,
    appliedAt,
    decidedAt,
    disbursedAt,
    nextDueDate: params.status === "active" || params.status === "overdue" ? nextInst?.dueDate : undefined,
    overdueDays: params.overdueDays || 0,
    turnaroundHours: params.turnaroundHours ?? 18,
    decisionNote: params.decisionNote,
    schedule,
  }
}
