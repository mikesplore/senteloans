import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { addAudit, getStore, nextId } from "@/lib/starvalue/data"
import { generateMpesaReceipt, normalizeMpesaPhone } from "@/lib/starvalue/format"

const savingsDepositSchema = z.object({
  amountKES: z.number().finite().positive().max(1_000_000),
  phone: z.string().trim().min(9).max(20).optional(),
  note: z.string().trim().max(140).optional(),
})

export async function GET(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const store = getStore()

  let list = store.transactions
  if (user.role === "loan_manager") {
    list = list.filter((t) => t.managerId === user.id)
  } else if (user.role === "borrower") {
    list = list.filter((t) => t.borrowerId === user.id)
  }

  const type = req.nextUrl.searchParams.get("type")
  if (type && type !== "all") {
    list = list.filter((t) => t.type === type)
  }

  return NextResponse.json({
    transactions: list.slice(0, 100),
  })
}

export async function POST(req: NextRequest) {
  const gate = await requireApiRole(["borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const store = getStore()

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = savingsDepositSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid deposit amount." }, { status: 400 })
  }

  const normalized = normalizeMpesaPhone(parsed.data.phone || user.phone)
  if (!normalized) {
    return NextResponse.json({ error: "Enter a valid Kenyan M-Pesa number." }, { status: 400 })
  }

  const targetUser = store.users.find((u) => u.id === user.id)
  if (!targetUser) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 })
  }

  const amount = Math.round(parsed.data.amountKES)
  targetUser.savingsBalance = (targetUser.savingsBalance || 0) + amount
  const receipt = generateMpesaReceipt()

  const tx = {
    id: nextId("tx"),
    reference: `TX-2026-${store.sequence}`,
    mpesaReceipt: receipt,
    borrowerId: user.id,
    borrowerName: user.name,
    managerId: user.assignedManagerId,
    branchId: user.branchId,
    type: "savings_deposit" as const,
    method: "M-Pesa" as const,
    amountKES: amount,
    phone: `+${normalized}`,
    status: "completed" as const,
    createdAt: new Date().toISOString(),
    note: parsed.data.note || "M-Pesa Savings Deposit",
  }
  store.transactions.unshift(tx)

  addAudit({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: "Savings Deposit",
    target: tx.reference,
    detail: `Deposited KES ${amount.toLocaleString("en-KE")} via M-Pesa (${receipt}).`,
  })

  return NextResponse.json({
    transaction: tx,
    savingsBalance: targetUser.savingsBalance,
    mpesaReceipt: receipt,
  })
}
