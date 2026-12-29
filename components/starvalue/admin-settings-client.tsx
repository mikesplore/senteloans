"use client"

import React, { useCallback, useEffect, useState } from "react"
import { Loader2, Smartphone } from "lucide-react"
import { toast } from "sonner"
import type { Branch, LoanProduct, PublicUser } from "@/lib/starvalue/types"
import { formatKESCompact } from "@/lib/starvalue/format"
import { AppShell } from "./app-shell"
import { StatusText } from "./status-text"
import { PWAInstallButton } from "@/components/pwa-install-button"

export function AdminSettingsClient({
  user,
  branchName,
}: {
  user: PublicUser
  branchName: string
}) {
  const [products, setProducts] = useState<LoanProduct[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [mpesa, setMpesa] = useState<{ configured: boolean; shortcode: string; environment: string } | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/sv/products", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      setProducts(json.products || [])
      setBranches(json.branches || [])
      setMpesa(json.mpesa || null)
    } catch {
      toast.error("Unable to load settings.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleProduct = async (product: LoanProduct) => {
    try {
      const res = await fetch("/api/sv/products", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({ id: product.id, active: !product.active }),
      })
      if (!res.ok) throw new Error("Failed")
      toast.success(`${product.name} ${product.active ? "paused" : "activated"}.`)
      load()
    } catch {
      toast.error("Could not update product.")
    }
  }

  return (
    <AppShell
      user={user}
      branchName={branchName}
      title="Settings"
      subtitle="Loan products, M-Pesa Daraja gateway status, and Kenyan branch targets."
    >
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading configuration…</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* M-Pesa Daraja Configuration */}
          <section className="rounded-2xl bg-card border border-border p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Safaricom M-Pesa Daraja
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                    {mpesa?.configured
                      ? `Paybill ${mpesa.shortcode} · ${mpesa.environment}`
                      : "M-Pesa demo mode"}
                  </p>
                </div>
              </div>
              <StatusText
                status={mpesa?.configured ? "active" : "pending"}
                label={mpesa?.configured ? "Live payments enabled" : "Demo payments only"}
              />
            </div>
            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              {mpesa?.configured
                ? "Safaricom M-Pesa payments are connected for repayments and loan disbursements."
                : "Demo mode uses generated receipts. No payment is sent to Safaricom."}
            </p>
          </section>

          {/* Loan Products */}
          <section className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="font-display text-base font-bold text-foreground">Loan Products</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Control which products borrowers can apply for
              </p>
            </div>
            <div className="divide-y divide-border">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-foreground">{p.name}</p>
                      <span className="text-xs text-muted-foreground">{p.category}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                      {p.interestRateAnnual}% p.a. · {formatKESCompact(p.minAmountKES)} – {formatKESCompact(p.maxAmountKES)} · {p.minTenureMonths}–{p.maxTenureMonths} mo
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleProduct(p)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      p.active
                        ? "border-emerald-600/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "border-border bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.active ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Branches */}
          <section className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="font-display text-base font-bold text-foreground">Kenyan Branches</h2>
            </div>
            <div className="divide-y divide-border">
              {branches.map((br) => (
                <div
                  key={br.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-foreground">{br.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {br.address} · {br.county} County
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-foreground tabular-nums whitespace-nowrap">
                    {formatKESCompact(br.targetMonthlyKES)}/mo
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* PWA */}
          <section className="rounded-2xl bg-card border border-border p-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">Mobile App Install</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Install Star Value as a standalone Progressive Web App on Android, iPhone, or desktop.
              </p>
            </div>
            <PWAInstallButton variant="button" />
          </section>
        </div>
      )}
    </AppShell>
  )
}
