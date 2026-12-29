import { CreditCard, Smartphone } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { EditFormData, EditFormField } from "./edit-form"

const MOBILE_PROVIDERS = ["M-PESA", "Airtel Money", "M-Sente"]
const BANKS = ["KCB Bank", "Co-operative Bank", "NCBA Bank", "Equity Bank", "Bank of Africa", "Postbank Kenya", "Other"]

/** Mobile money and bank payout accounts used for disbursements and collections. */
export function PayoutAccountsCard({
  formData,
  onChange,
}: {
  formData: EditFormData
  onChange: (field: EditFormField, value: string) => void
}) {
  return (
    <Card id="payout">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Linked Payout Accounts
        </CardTitle>
        <CardDescription>
          Configure payout accounts for loan disbursements and repayment collections. Essential for financial
          transactions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b">
            <Smartphone className="h-4 w-4 text-primary" />
            <h4 className="font-medium">Mobile Money Account</h4>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="mobileMoneyProvider">Mobile Money Provider</Label>
              <Select value={formData.mobileMoneyProvider} onValueChange={(value) => onChange("mobileMoneyProvider", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {MOBILE_PROVIDERS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobileMoneyNumber">Mobile Money Number</Label>
              <Input
                id="mobileMoneyNumber"
                value={formData.mobileMoneyNumber}
                onChange={(e) => onChange("mobileMoneyNumber", e.target.value)}
                placeholder="e.g., +254701234567"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b">
            <CreditCard className="h-4 w-4 text-primary" />
            <h4 className="font-medium">Bank Account Details</h4>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <Select value={formData.bankName} onValueChange={(value) => onChange("bankName", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select bank" />
                </SelectTrigger>
                <SelectContent>
                  {BANKS.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankAccountNumber">Account Number</Label>
              <Input
                id="bankAccountNumber"
                value={formData.bankAccountNumber}
                onChange={(e) => onChange("bankAccountNumber", e.target.value)}
                placeholder="e.g., 9030012345678"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankAccountName">Account Name</Label>
              <Input
                id="bankAccountName"
                value={formData.bankAccountName}
                onChange={(e) => onChange("bankAccountName", e.target.value)}
                placeholder="Account holder name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankBranch">Branch</Label>
              <Input
                id="bankBranch"
                value={formData.bankBranch}
                onChange={(e) => onChange("bankBranch", e.target.value)}
                placeholder="e.g., Nairobi Main Branch"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
