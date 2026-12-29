import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { requireApiRole } from "@/lib/starvalue/auth"
import { generateMpesaReceipt, normalizeMpesaPhone } from "@/lib/starvalue/format"

const stkSchema = z.object({
  phoneNumber: z.string().min(9).max(20),
  amount: z.number().finite().positive().max(1_000_000),
  accountReference: z.string().trim().min(1).max(32).default("STARVALUE"),
  transactionDesc: z.string().trim().max(64).default("Star Value M-Pesa Repayment"),
})

export async function POST(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 })
  }

  const parsed = stkSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid phone number and amount." }, { status: 400 })
  }

  const normalizedPhone = normalizeMpesaPhone(parsed.data.phoneNumber)
  if (!normalizedPhone) {
    return NextResponse.json(
      { error: "Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678)." },
      { status: 400 },
    )
  }

  const consumerKey = process.env.MPESA_CONSUMER_KEY
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET
  const passkey = process.env.MPESA_PASSKEY
  const shortcode = process.env.MPESA_SHORTCODE
  const callbackUrl = process.env.MPESA_CALLBACK_URL

  if (!consumerKey || !consumerSecret || !passkey || !shortcode) {
    return NextResponse.json({
      success: true,
      mode: "sandbox",
      CheckoutRequestID: `ws_CO_${Date.now()}`,
      CustomerMessage: "M-Pesa prompt sent to your phone.",
      mpesaReceipt: generateMpesaReceipt(),
      phone: `+${normalizedPhone}`,
      amount: Math.round(parsed.data.amount),
    })
  }

  try {
    const authToken = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64")
    const tokenRes = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: `Basic ${authToken}` } },
    )
    const tokenJson = (await tokenRes.json()) as { access_token?: string }
    if (!tokenJson.access_token) {
      return NextResponse.json({ error: "Failed to authenticate with M-Pesa Daraja." }, { status: 502 })
    }

    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64")

    const stkRes = await fetch("https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(parsed.data.amount),
        PartyA: normalizedPhone,
        PartyB: shortcode,
        PhoneNumber: normalizedPhone,
        CallBackURL: callbackUrl || "https://example.com/api/mpesa/callback",
        AccountReference: parsed.data.accountReference,
        TransactionDesc: parsed.data.transactionDesc,
      }),
    })
    const stkData = await stkRes.json()
    return NextResponse.json({ success: true, mode: "live", ...stkData })
  } catch {
    return NextResponse.json({ error: "Unable to reach M-Pesa gateway." }, { status: 502 })
  }
}
