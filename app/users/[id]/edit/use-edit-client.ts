"use client"

import { useEffect, useState } from "react"
import { getSession, updateInstitutionConfig, type SessionData } from "@/lib/session"
import {
  EMPTY_EDIT_FORM,
  toEditDocs,
  toEditForm,
  type EditClientRecord,
  type EditDocs,
  type EditFormData,
  type ShareRow,
} from "./edit-form"

interface InstitutionConfig {
  modules?: { shares?: boolean; savings?: boolean }
  shareValue?: number
  clientTerminology?: string
}

/** Loads the client, institution config, and shares for the edit screen. */
export function useEditClient(clientId: string) {
  const [user, setUser] = useState<EditClientRecord | null>(null)
  const [session, setSession] = useState<SessionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [docs, setDocs] = useState<EditDocs>({ passportPhoto: "", nationalIdFront: "", nationalIdBack: "" })
  const [docUploading, setDocUploading] = useState<Record<string, boolean>>({})
  const [formData, setFormData] = useState<EditFormData>(EMPTY_EDIT_FORM)
  const [instConfig, setInstConfig] = useState<InstitutionConfig | null>(null)
  const [instType, setInstType] = useState<string | null>(null)
  const [shares, setShares] = useState<ShareRow[] | null>(null)

  useEffect(() => {
    setSession(getSession())
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/institution/clients/${clientId}`, { cache: "no-store" })
        if (!res.ok) {
          const { error } = await res.json()
          throw new Error(error || "Failed to load client")
        }
        const { client } = (await res.json()) as { client: EditClientRecord }
        if (cancelled) return
        setUser(client)
        setFormData(toEditForm(client))
        setDocs(toEditDocs(client))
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
  }, [clientId])

  // Local fallback config if session is missing or stale
  const sessionConfig = session?.institution?.config as InstitutionConfig | undefined
  const hasShares = Boolean(
    (sessionConfig?.modules?.shares ?? instConfig?.modules?.shares) &&
      ["SACCO", "MFI"].includes((session?.institution?.type as string) || instType || ""),
  )
  const configuredShareValue = (sessionConfig?.shareValue ?? instConfig?.shareValue) as number | undefined

  useEffect(() => {
    if (!hasShares) return
    async function loadShares() {
      try {
        const res = await fetch(`/api/institution/clients/${clientId}/shares`, { cache: "no-store" })
        if (!res.ok) {
          const { error } = await res.json()
          throw new Error(error || "Failed to load shares")
        }
        const { shares } = (await res.json()) as { shares: ShareRow[] }
        setShares(shares)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to load shares")
      }
    }
    loadShares()
  }, [hasShares, clientId])

  // If session config is missing, hydrate from API and cache locally (best-effort)
  useEffect(() => {
    async function hydrateConfig() {
      if (session?.institution?.config) return
      try {
        const res = await fetch(`/api/institution/settings`, { cache: "no-store" })
        if (!res.ok) return
        const data = await res.json()
        if (data?.config) {
          setInstConfig(data.config)
          setInstType(data.type)
          try {
            updateInstitutionConfig(data.config)
          } catch {
            /* caching is optional */
          }
        }
      } catch {
        /* ignore: fallback config is optional */
      }
    }
    hydrateConfig()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.institution?.config])

  const clientTerm = sessionConfig?.clientTerminology
  const singular = clientTerm === "Borrower" || clientTerm === "Client" ? clientTerm : "Member"
  const terminology = {
    singular,
    edit: `Edit ${singular}`,
    update: `Update ${singular}`,
  }

  return {
    clientId,
    user,
    session,
    loading,
    saving,
    setSaving,
    error,
    setError,
    success,
    setSuccess,
    docs,
    setDocs,
    docUploading,
    setDocUploading,
    formData,
    setFormData,
    shares,
    setShares,
    hasShares,
    configuredShareValue,
    terminology,
  }
}

export type EditClientState = ReturnType<typeof useEditClient>
