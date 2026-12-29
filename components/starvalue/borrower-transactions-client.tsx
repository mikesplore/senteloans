"use client"

import React, { useCallback, useEffect, useState } from "react"
import { Loader2, PiggyBank } from "lucide-react"
import { toast } from "sonner"
import type { PublicUser, Transaction } from "@/lib/starvalue/types"
import { formatDateTime, formatKES } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"
import { MpesaStkModal } from "./mpesa-stk-modal"

export function BorrowerTransactionsClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [txs, setTxs] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [depositOpen, setDepositOpen] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/transactions", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      setTxs(json.transactions || [])
    } catch {
      toast.error("Unable to load receipts.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="M-Pesa Receipts"
      subtitle="Every loan disbursement, repayment, and savings deposit recorded on your account."
      action={
        <button
          type="button"
          onClick={() => setDepositOpen(true)}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          <PiggyBank className="w-4 h-4" />
          <span>Save via M-Pesa</span>
        </button>
      }
    >
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading receipts…</span>
        </div>
      ) : txs.length === 0 ? (
        <div className="rounded-2xl bg-card border border-border py-14 text-center text-sm text-muted-foreground">
          No receipts yet.
        </div>
      ) : (
        <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
          {txs.map((tx) => (
            <div
              key={tx.id}
              className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-sm tabular-nums"
            >
              <div className="min-w-0">
                <p className="font-semibold text-foreground truncate">{tx.note}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tx.method} · {tx.mpesaReceipt || tx.reference} · {formatDateTime(tx.createdAt)}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`font-display font-bold ${
                    tx.type === "loan_disbursement"
                      ? "text-foreground"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {formatKES(tx.amountKES)}
                </p>
                <StatusText status={tx.status} className="justify-end" />
              </div>
            </div>
          ))}
        </div>
      )}

      <MpesaStkModal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        onSuccess={() => load()}
        mode="savings"
        defaultAmountKES={2500}
        defaultPhone={user.phone}
      />
    </AppShell>
  )
}
