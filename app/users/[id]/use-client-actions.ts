"use client"

import { useState, type Dispatch, type SetStateAction } from "react"
import type { ClientProfileView } from "./profile-mapper"
import type { KycPendingItem } from "./use-client-profile"

function generatePassword(len = 16) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%&" // avoid ambiguous chars
  const arr = new Uint32Array(len)
  crypto.getRandomValues(arr)
  return Array.from(arr, (n) => chars[n % chars.length]).join("")
}

async function readJson(res: Response): Promise<any> {
  return res.json().catch(() => ({}))
}

interface ClientActionsArgs {
  userId: string
  user: ClientProfileView | null
  setUser: Dispatch<SetStateAction<ClientProfileView | null>>
  setKycPending: Dispatch<SetStateAction<KycPendingItem[]>>
}

/** Login provisioning and KYC review actions for a single client profile. */
export function useClientActions({ userId, user, setUser, setKycPending }: ClientActionsArgs) {
  const [enableLoading, setEnableLoading] = useState(false)
  const [enableError, setEnableError] = useState<string | null>(null)
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [rejectReason, setRejectReason] = useState("")
  const [actionBusy, setActionBusy] = useState(false)

  async function handleEnableClientLogin() {
    setEnableError(null)
    setGeneratedPassword(null)
    setCopied(false)
    if (!user?.email) {
      setEnableError("Client email is required. Please add an email on the profile first.")
      return
    }
    // Confirm if this is a password reset (already enabled)
    if (user?.supabaseUserId) {
      const ok = window.confirm("This will reset the client's password and invalidate the old one. Continue?")
      if (!ok) return
    }
    try {
      setEnableLoading(true)
      const password = generatePassword(16)
      const res = await fetch(`/api/institution/clients/${encodeURIComponent(user.id)}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(user.email).trim().toLowerCase(), password }),
      })
      const data = await readJson(res)
      if (!res.ok) throw new Error(data?.error || "Failed to enable client login")
      setGeneratedPassword(password)
      // Refresh client to reflect supabase_user_id linkage
      try {
        const res2 = await fetch(`/api/institution/clients/${encodeURIComponent(user.id)}`, { cache: "no-store" })
        if (res2.ok) {
          const payload = await res2.json()
          const c = payload?.client
          if (c) setUser((prev) => (prev ? { ...prev, supabaseUserId: c.supabase_user_id || prev.supabaseUserId || null } : prev))
        }
      } catch {
        /* ignore: linkage refresh is best effort */
      }
    } catch (e: unknown) {
      setEnableError(e instanceof Error ? e.message : "Failed to enable client login")
    } finally {
      setEnableLoading(false)
    }
  }

  async function copyPassword() {
    if (!generatedPassword) return
    try {
      await navigator.clipboard.writeText(generatedPassword)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore
    }
  }

  async function handleApproveKyc(pendingId: string) {
    if (!userId) return
    try {
      setActionBusy(true)
      const res = await fetch(`/api/institution/clients/${userId}/kyc/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pendingId }),
      })
      const data = await readJson(res)
      if (!res.ok) throw new Error(data?.error || "Approve failed")
      // Reload pending list and client data
      setKycPending((prev) => prev.filter((item) => item.pendingId !== pendingId))
      const clientRes = await fetch(`/api/institution/clients/${userId}`, { cache: "no-store" })
      if (clientRes.ok) {
        const payload = await clientRes.json()
        const c = payload?.client
        if (c) {
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  passportPhoto: c.passport_photo || prev.passportPhoto,
                  nationalIdFront: c.national_id_front || prev.nationalIdFront,
                  nationalIdBack: c.national_id_back || prev.nationalIdBack,
                  kycStatus: c.kyc_status || prev.kycStatus,
                }
              : prev,
          )
        }
      }
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Failed to approve")
    } finally {
      setActionBusy(false)
    }
  }

  async function handleRejectKyc(pendingId: string) {
    if (!userId) return
    const reason = rejectReason.trim()
    if (!reason) {
      alert("Rejection reason is required")
      return
    }
    try {
      setActionBusy(true)
      const res = await fetch(`/api/institution/clients/${userId}/kyc/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pendingId, reason }),
      })
      const data = await readJson(res)
      if (!res.ok) throw new Error(data?.error || "Reject failed")
      setKycPending((prev) => prev.filter((item) => item.pendingId !== pendingId))
      setRejectReason("")
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Failed to reject")
    } finally {
      setActionBusy(false)
    }
  }

  return {
    enableLoading,
    enableError,
    generatedPassword,
    copied,
    rejectReason,
    setRejectReason,
    actionBusy,
    handleEnableClientLogin,
    copyPassword,
    handleApproveKyc,
    handleRejectKyc,
  }
}
