"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/toast"
import { CheckCircle, AlertCircle, Shield } from "lucide-react"

interface PendingItem {
  pendingId: string
  clientId: string
  institutionId: string
  docType: "passport_photo" | "national_id_front" | "national_id_back"
  url: string
  submittedAt: string
  client?: { id: string; client_number: string; full_name: string; institution_id: string } | null
}

export default function AdminKycReviewPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<PendingItem[]>([])
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [rejectReason, setRejectReason] = useState("")
  const [bulkBusy, setBulkBusy] = useState(false)
  const { toast } = useToast()

  const selectedIds = useMemo(() => Object.keys(selected).filter((k) => selected[k]), [selected])

  const load = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/kyc/pending", { cache: "no-store" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Failed to fetch pending docs")
      setItems(Array.isArray(data?.items) ? data.items : [])
      setSelected({})
    } catch (e: any) {
      toast({ title: "Load failed", description: e?.message || "Unexpected error", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const toggle = (id: string) => setSelected((p) => ({ ...p, [id]: !p[id] }))
  const toggleAll = () => {
    if (selectedIds.length === items.length) {
      setSelected({})
    } else {
      const next: Record<string, boolean> = {}
      for (const it of items) next[it.pendingId] = true
      setSelected(next)
    }
  }

  const approveOne = async (it: PendingItem) => {
    const res = await fetch(`/api/institution/clients/${it.clientId}/kyc/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pendingId: it.pendingId }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data?.error || "Approve failed")
  }

  const rejectOne = async (it: PendingItem, reason: string) => {
    const res = await fetch(`/api/institution/clients/${it.clientId}/kyc/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pendingId: it.pendingId, reason }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data?.error || "Reject failed")
  }

  const bulkApprove = async () => {
    if (selectedIds.length === 0) {
      toast({ title: "No selection", description: "Select one or more rows to approve.", variant: "destructive" })
      return
    }
    try {
      setBulkBusy(true)
      const map = new Map(items.map((it) => [it.pendingId, it]))
      for (const id of selectedIds) {
        const it = map.get(id)
        if (it) await approveOne(it)
      }
      toast({ title: "Approved", description: `Approved ${selectedIds.length} item(s).`, variant: "success" })
      await load()
    } catch (e: any) {
      toast({ title: "Bulk approve failed", description: e?.message || "Unexpected error", variant: "destructive" })
    } finally {
      setBulkBusy(false)
    }
  }

  const bulkReject = async () => {
    if (selectedIds.length === 0) {
      toast({ title: "No selection", description: "Select one or more rows to reject.", variant: "destructive" })
      return
    }
    const reason = rejectReason.trim()
    if (!reason) {
      toast({ title: "Reason required", description: "Provide a reason for rejection.", variant: "destructive" })
      return
    }
    try {
      setBulkBusy(true)
      const map = new Map(items.map((it) => [it.pendingId, it]))
      for (const id of selectedIds) {
        const it = map.get(id)
        if (it) await rejectOne(it, reason)
      }
      toast({ title: "Rejected", description: `Rejected ${selectedIds.length} item(s).`, variant: "success" })
      setRejectReason("")
      await load()
    } catch (e: any) {
      toast({ title: "Bulk reject failed", description: e?.message || "Unexpected error", variant: "destructive" })
    } finally {
      setBulkBusy(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-semibold">KYC Reviews</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => void load()} disabled={loading || bulkBusy}>Refresh</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 mb-4">
            <Button size="sm" onClick={toggleAll} variant="outline">{selectedIds.length === items.length && items.length > 0 ? "Unselect All" : "Select All"}</Button>
            <Button size="sm" onClick={() => void bulkApprove()} disabled={bulkBusy || selectedIds.length === 0}>Approve Selected</Button>
            <div className="flex items-center gap-2">
              <Input placeholder="Rejection reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="w-64" />
              <Button size="sm" variant="destructive" onClick={() => void bulkReject()} disabled={bulkBusy || selectedIds.length === 0}>Reject Selected</Button>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Doc Type</TableHead>
                <TableHead>Preview</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <div className="text-sm text-muted-foreground">Loading...</div>
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <div className="text-sm text-muted-foreground">No pending documents</div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((it) => (
                  <TableRow key={it.pendingId}>
                    <TableCell>
                      <input type="checkbox" checked={!!selected[it.pendingId]} onChange={() => toggle(it.pendingId)} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{it.client?.full_name || "—"}</span>
                        <span className="text-xs text-muted-foreground">{it.client?.client_number || it.clientId}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{it.docType.replaceAll("_", " ")}</Badge>
                    </TableCell>
                    <TableCell>
                      <a href={it.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">Open</a>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(it.submittedAt).toLocaleString()}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={async () => { try { await approveOne(it); toast({ title: "Approved", variant: "success" }); await load(); } catch (e: any) { toast({ title: "Approve failed", description: e?.message || "Unexpected error", variant: "destructive" }) }}}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={async () => { const r = rejectReason.trim(); if (!r) { toast({ title: "Reason required", description: "Provide a reason for rejection.", variant: "destructive" }); return; } try { await rejectOne(it, r); toast({ title: "Rejected", variant: "success" }); await load(); } catch (e: any) { toast({ title: "Reject failed", description: e?.message || "Unexpected error", variant: "destructive" }) }}}>Reject</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableCaption>Review and action pending KYC documents submitted by clients.</TableCaption>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
