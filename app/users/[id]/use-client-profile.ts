"use client"

import { useEffect, useState } from "react"
import { getSession, type SessionData } from "@/lib/session"
import { mapApiClient, type ApiClient, type ClientProfileView } from "./profile-mapper"

export interface KycPendingItem {
  pendingId: string
  docType: string
  submittedAt: string
  url: string
}

async function readJson(res: Response): Promise<any> {
  return res.json().catch(() => ({}))
}

/** Loads the client profile plus its savings, loan, and pending KYC summaries. */
export function useClientProfile(userId: string) {
  const [user, setUser] = useState<ClientProfileView | null>(null)
  const [session, setSession] = useState<SessionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingSavings, setLoadingSavings] = useState(false)
  const [primarySavingsId, setPrimarySavingsId] = useState<string | null>(null)
  const [savingsBalance, setSavingsBalance] = useState(0)
  const [activeLoansCount, setActiveLoansCount] = useState(0)
  const [outstandingBalance, setOutstandingBalance] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [kycPending, setKycPending] = useState<KycPendingItem[]>([])
  const [kycLoading, setKycLoading] = useState(false)

  useEffect(() => {
    setSession(getSession())
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/institution/clients/${userId}`, { cache: "no-store" })
        if (!res.ok) {
          const { error } = await res.json()
          throw new Error(error || "Failed to load client")
        }
        const { client } = (await res.json()) as { client: ApiClient }
        if (cancelled) return
        setUser(mapApiClient(client))
      } catch (e: unknown) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load client")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  useEffect(() => {
    let cancelled = false
    async function loadSavings() {
      if (!user?.id) return
      setLoadingSavings(true)
      try {
        const res = await fetch(`/api/institution/savings?client_id=${encodeURIComponent(user.id)}&limit=1`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || "Failed to load savings")
        const first = (data.items || [])[0]
        if (!cancelled) setPrimarySavingsId(first?.id || null)
      } catch {
        if (!cancelled) setPrimarySavingsId(null)
      } finally {
        if (!cancelled) setLoadingSavings(false)
      }
    }
    loadSavings()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    let cancelled = false
    async function loadSavingsBalance() {
      if (!user?.id) return
      try {
        const res = await fetch(`/api/institution/savings?client_id=${encodeURIComponent(user.id)}&limit=100`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || "Failed to load savings")
        const accounts = data.items || []
        const total = accounts.reduce((sum: number, acc: { available_balance?: string }) => sum + (parseFloat(acc.available_balance ?? "") || 0), 0)
        if (!cancelled) setSavingsBalance(total)
      } catch {
        if (!cancelled) setSavingsBalance(0)
      }
    }
    loadSavingsBalance()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    let cancelled = false
    async function loadLoansData() {
      if (!user?.id) return
      try {
        const res = await fetch(`/api/institution/loans?client_id=${encodeURIComponent(user.id)}&limit=100`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || "Failed to load loans")
        const loans = data.items || []
        // Count active loans (Active, Disbursed, Under Review, Approved statuses)
        const activeStatuses = ["Active", "Disbursed", "Under Review", "Approved"]
        const activeLoans = loans.filter((loan: { status: string }) => activeStatuses.includes(loan.status))
        const totalOutstanding = activeLoans.reduce(
          (sum: number, loan: { outstanding_balance?: string }) => sum + (parseFloat(loan.outstanding_balance ?? "") || 0),
          0,
        )
        if (!cancelled) {
          setActiveLoansCount(activeLoans.length)
          setOutstandingBalance(totalOutstanding)
        }
      } catch {
        if (!cancelled) {
          setActiveLoansCount(0)
          setOutstandingBalance(0)
        }
      }
    }
    loadLoansData()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    let cancelled = false
    async function loadKyc() {
      if (!userId) return
      setKycLoading(true)
      try {
        const res = await fetch(`/api/institution/admin/kyc/pending?clientId=${encodeURIComponent(userId)}`, { cache: "no-store" })
        const data = await readJson(res)
        if (!res.ok) throw new Error(data?.error || "Failed to load KYC docs")
        if (!cancelled) setKycPending(data?.items || [])
      } catch {
        if (!cancelled) setKycPending([])
      } finally {
        if (!cancelled) setKycLoading(false)
      }
    }
    loadKyc()
    return () => {
      cancelled = true
    }
  }, [userId])

  return {
    user,
    setUser,
    session,
    loading,
    error,
    loadingSavings,
    primarySavingsId,
    savingsBalance,
    activeLoansCount,
    outstandingBalance,
    kycPending,
    setKycPending,
    kycLoading,
  }
}
