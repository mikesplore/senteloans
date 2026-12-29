"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { upload } from "@/lib/blob-stub"
import {
  buildClientPayload,
  validateEditForm,
  type EditFormField,
  type KycDocType,
  type ShareRow,
} from "./edit-form"
import type { EditClientState } from "./use-edit-client"

async function errorFrom(res: Response, fallback: string): Promise<Error> {
  const body = await res.json().catch(() => ({}))
  return new Error(body?.error || fallback)
}

/** Save, document upload, and share purchase actions for the edit screen. */
export function useEditActions(state: EditClientState) {
  const router = useRouter()
  const { clientId, formData, setFormData, setError, setSuccess, setSaving, setDocs, setDocUploading, setShares, hasShares } =
    state

  const handleInputChange = (field: EditFormField, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleDocUpload = async (docType: KycDocType, file: File) => {
    try {
      setDocUploading((p) => ({ ...p, [docType]: true }))
      const name = `client-kyc/${clientId}/${docType}-${Date.now()}-${file.name}`
      const res = await upload(name, file, {
        handleUploadUrl: "/api/vercel_blob/upload",
        access: "public",
        contentType: file.type,
      })
      // Persist URL to Supabase via our API (works locally without Vercel callback)
      await fetch(`/api/institution/clients/${clientId}/kyc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docType, url: res.url }),
      })
      setDocs((prev) => {
        const next = { ...prev }
        if (docType === "passport_photo") next.passportPhoto = res.url
        if (docType === "national_id_front") next.nationalIdFront = res.url
        if (docType === "national_id_back") next.nationalIdBack = res.url
        return next
      })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to upload document")
      throw e // Re-throw for FileUpload component to handle
    } finally {
      setDocUploading((p) => ({ ...p, [docType]: false }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const email = formData.email.trim()
    const phone = formData.phoneNumber.trim()
    const validationError = validateEditForm(formData, email, phone)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/institution/clients/${clientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildClientPayload(formData, email, phone)),
      })
      if (!res.ok) throw await errorFrom(res, "Failed to update client")

      if (formData.sharesToBuy && Number(formData.sharesToBuy) > 0) {
        const sharesRes = await fetch(`/api/institution/clients/${clientId}/shares`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ numberOfShares: Number(formData.sharesToBuy) }),
        })
        if (!sharesRes.ok) throw await errorFrom(sharesRes, "Failed to purchase shares")
      }

      setSuccess("Saved successfully")
      router.push(`/users/${clientId}`)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update client")
    } finally {
      setSaving(false)
    }
  }

  const handleSharesPurchaseOnly = async () => {
    if (!formData.sharesToBuy || Number(formData.sharesToBuy) <= 0) {
      setError("Please enter a valid number of shares to buy")
      return
    }

    setError(null)
    setSuccess(null)
    setSaving(true)

    try {
      const res = await fetch(`/api/institution/clients/${clientId}/shares`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numberOfShares: Number(formData.sharesToBuy) }),
      })
      if (!res.ok) throw await errorFrom(res, "Failed to purchase shares")
      setSuccess("Shares purchased successfully")
      setFormData((prev) => ({ ...prev, sharesToBuy: "" }))
      // Reload shares data
      if (hasShares) {
        const sharesRes = await fetch(`/api/institution/clients/${clientId}/shares`, { cache: "no-store" })
        if (sharesRes.ok) {
          const { shares } = (await sharesRes.json()) as { shares: ShareRow[] }
          setShares(shares)
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to purchase shares")
    } finally {
      setSaving(false)
    }
  }

  return { handleInputChange, handleDocUpload, handleSubmit, handleSharesPurchaseOnly }
}
