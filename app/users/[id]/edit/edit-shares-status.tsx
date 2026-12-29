import { Calculator, Share } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { EditFormData, EditFormField, ShareRow } from "./edit-form"

interface SharesCardProps {
  formData: EditFormData
  shares: ShareRow[] | null
  configuredShareValue: number | undefined
  singular: string
  saving: boolean
  onChange: (field: EditFormField, value: string) => void
  onPurchase: () => void
}

/** Share holdings summary and a purchase form. Rendered only when the institution uses shares. */
export function SharesCard({
  formData,
  shares,
  configuredShareValue,
  singular,
  saving,
  onChange,
  onPurchase,
}: SharesCardProps) {
  const rows = Array.isArray(shares) ? shares : []
  const totalShares = rows.reduce((acc, r) => acc + (r.number_of_shares || 0), 0)
  const totalValue = rows.reduce((acc, r) => acc + (r.total_value || 0), 0)
  const lastShareValue = rows[0]?.share_value

  return (
    <Card id="shares">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share className="h-5 w-5" />
          Shares Management
        </CardTitle>
        <CardDescription>Purchase and manage shares for this {singular.toLowerCase()}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configuredShareValue && (
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
            <p className="text-sm text-yellow-700 font-medium">
              Share value is not configured. Please configure it in the institution settings.
            </p>
          </div>
        )}
        {shares && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{totalShares}</div>
                <div className="text-sm text-muted-foreground">Total Shares</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{lastShareValue ?? configuredShareValue ?? "-"}</div>
                <div className="text-sm text-muted-foreground">Value per Share</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">KES {Number(totalValue || 0).toLocaleString("en-KE")}</div>
                <div className="text-sm text-muted-foreground">Total Value</div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3 items-end">
                  <div className="space-y-2">
                    <Label htmlFor="sharesToBuy">Shares to Purchase</Label>
                    <Input
                      id="sharesToBuy"
                      type="number"
                      min={1}
                      value={formData.sharesToBuy}
                      onChange={(e) => onChange("sharesToBuy", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Value per Share</Label>
                    <Input value={`KES ${configuredShareValue ?? "-"}`} readOnly />
                  </div>
                  <div className="flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-muted-foreground" />
                    <Button type="button" onClick={onPurchase} disabled={!configuredShareValue || saving} className="flex-1">
                      {saving ? "Processing..." : "Purchase Shares"}
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  You can purchase shares separately or include them when saving all changes.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/** Account status, KYC status, loan officer, and internal notes. */
export function StatusManagementCard({
  formData,
  onChange,
}: {
  formData: EditFormData
  onChange: (field: EditFormField, value: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Status & Management</CardTitle>
        <CardDescription>Account status and administrative information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4" id="notes">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={formData.status} onValueChange={(value) => onChange("status", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
              <SelectItem value="Suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="kycStatus">KYC Status</Label>
          <Select value={formData.kycStatus} onValueChange={(value) => onChange("kycStatus", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select KYC status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Verified">Verified</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="loanOfficer">Loan Officer</Label>
          <Input id="loanOfficer" value={formData.loanOfficer} onChange={(e) => onChange("loanOfficer", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => onChange("notes", e.target.value)}
            placeholder="Additional notes or comments..."
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  )
}
