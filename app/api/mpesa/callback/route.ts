import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { Body } = body || {}
    const stkCallback = Body?.stkCallback

    if (!stkCallback) {
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" })
    }

    const checkoutRequestID = stkCallback.CheckoutRequestID
    const resultCode = stkCallback.ResultCode
    const resultDesc = stkCallback.ResultDesc

    const supabase = await createClient()

    if (resultCode === 0) {
      // Payment successful
      const callbackMetadata = stkCallback.CallbackMetadata?.Item || []
      let amount = 0
      let mpesaReceiptNumber = ""
      let transactionDate = ""
      let phoneNumber = ""

      for (const item of callbackMetadata) {
        if (item.Name === "Amount") amount = item.Value
        if (item.Name === "MpesaReceiptNumber") mpesaReceiptNumber = item.Value
        if (item.Name === "TransactionDate") transactionDate = String(item.Value)
        if (item.Name === "PhoneNumber") phoneNumber = String(item.Value)
      }

      // Update transaction status in DB
      await supabase
        .from("senteloans_transactions")
        .update({
          status: "Completed",
          reference_number: mpesaReceiptNumber || checkoutRequestID,
          description: `M-Pesa payment confirmed (Receipt: ${mpesaReceiptNumber})`,
        })
        .eq("reference_number", checkoutRequestID)
    } else {
      // Payment failed or cancelled
      await supabase
        .from("senteloans_transactions")
        .update({
          status: "Failed",
          description: `M-Pesa failed: ${resultDesc}`,
        })
        .eq("reference_number", checkoutRequestID)
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Success" })
  } catch (error: any) {
    return NextResponse.json({ ResultCode: 1, ResultDesc: error.message }, { status: 500 })
  }
}
