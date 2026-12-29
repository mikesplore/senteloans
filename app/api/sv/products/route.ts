import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { addAudit, getStore } from "@/lib/starvalue/data"

const updateProductSchema = z.object({
  id: z.string().min(1),
  interestRateAnnual: z.number().finite().min(1).max(60).optional(),
  maxAmountKES: z.number().finite().min(5000).max(5_000_000).optional(),
  active: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const store = getStore()
  const darajaConfigured = Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_PASSKEY &&
      process.env.MPESA_SHORTCODE,
  )
  return NextResponse.json({
    products: store.products,
    branches: store.branches,
    mpesa: {
      configured: darajaConfigured,
      shortcode: process.env.MPESA_SHORTCODE || "174379",
      environment: darajaConfigured ? "Live Daraja" : "Sandbox Preview",
    },
  })
}

export async function PATCH(req: NextRequest) {
  const gate = await requireApiRole(["admin"], req)
  if (gate.errorResponse) return gate.errorResponse
  const store = getStore()

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = updateProductSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product settings." }, { status: 400 })
  }

  const product = store.products.find((p) => p.id === parsed.data.id)
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 })
  }

  if (parsed.data.interestRateAnnual !== undefined) {
    product.interestRateAnnual = parsed.data.interestRateAnnual
  }
  if (parsed.data.maxAmountKES !== undefined) {
    product.maxAmountKES = Math.round(parsed.data.maxAmountKES)
  }
  if (parsed.data.active !== undefined) {
    product.active = parsed.data.active
  }

  addAudit({
    actorId: gate.auth.user.id,
    actorName: gate.auth.user.name,
    actorRole: gate.auth.user.role,
    action: "Updated Loan Product",
    target: product.name,
    detail: `Rate: ${product.interestRateAnnual}% · Max: KES ${product.maxAmountKES.toLocaleString("en-KE")}.`,
  })

  return NextResponse.json({ product })
}
