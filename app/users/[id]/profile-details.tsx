import type React from "react"
import { Briefcase, CreditCard, FileText, Phone, TrendingUp, User, Users } from "lucide-react"
import type { ClientProfileView } from "./profile-mapper"
import { Label, formatCurrency, formatDate } from "./profile-ui"

interface ProfileDetailsProps {
  user: ClientProfileView
  clientTerm: string
  showShares: boolean
}

function Heading({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="border-b pb-4">
      <div className="flex items-center space-x-2 mb-2">
        {icon}
        <h2 className="text-xl font-semibold">{title}</h2>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <p className="text-sm font-medium">{value}</p>
    </div>
  )
}

function PayoutBlock({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <div className="p-4 border border-border rounded-lg">
      <div className="text-sm font-medium mb-2">{title}</div>
      <div className="grid md:grid-cols-2 gap-3 text-sm">
        {rows.map((row) => (
          <div key={row.label}>
            <Label>{row.label}</Label>
            <p className="font-medium">{row.value || "-"}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Personal, contact, employment, next of kin, shares, and payout details. */
export function ProfileDetails({ user, clientTerm, showShares }: ProfileDetailsProps) {
  const hasMobileMoney = Boolean(user.mobileMoneyProvider || user.mobileMoneyNumber)
  const hasBank = Boolean(user.bankName || user.bankAccountNumber || user.bankAccountName || user.bankBranch)

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-6">
        <div className="border-b pb-4">
          <div className="flex items-center space-x-2 mb-2">
            <User className="h-4 w-4 text-primary" />
            <h2 className="text-xl font-semibold">Personal Information</h2>
          </div>
        </div>
        <div className="space-y-4">
          <Field label="Full Name" value={user.fullName} />
          <Field label="National ID" value={user.nationalId} />
          <Field label="Date of Birth" value={formatDate(user.dateOfBirth)} />
          <Field label="Gender" value={user.gender} />
          <Field label="Marital Status" value={user.maritalStatus} />
          <Field label={`${clientTerm} Type`} value={user.clientType} />
          <Field label={`${clientTerm} Number`} value={user.clientNumber} />
          <Field label="Join Date" value={formatDate(user.joinDate)} />
        </div>
      </div>

      <div className="space-y-6">
        <Heading icon={<Phone className="h-4 w-4 text-primary" />} title="Contact Information" />
        <div className="space-y-4">
          <Field label="Phone Number" value={user.phoneNumber} />
          {user.email && <Field label="Email Address" value={user.email} />}
          <Field label="Location" value={`${user.village}, ${user.district}`} />
        </div>
      </div>

      {user.notes && (
        <div className="space-y-6 md:col-span-2">
          <Heading icon={<FileText className="h-4 w-4 text-primary" />} title="Notes" />
          <div className="space-y-2">
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">{user.notes}</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <Heading icon={<Briefcase className="h-4 w-4 text-primary" />} title="Employment Information" />
        <div className="space-y-4">
          <Field label="Occupation" value={user.occupation} />
          <Field label="Monthly Income" value={formatCurrency(user.monthlyIncome)} />
        </div>
      </div>

      <div className="space-y-6">
        <Heading icon={<Users className="h-4 w-4 text-primary" />} title="Next of Kin Information" />
        <div className="space-y-4">
          <Field label="Full Name" value={user.nextOfKinName} />
          <Field label="Relationship" value={user.nextOfKinRelationship} />
          <Field label="Phone Number" value={user.nextOfKinPhone} />
        </div>
      </div>

      {showShares && (
        <div className="space-y-6 md:col-span-2">
          <div className="border-b pb-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-xl font-semibold">Share Information</h2>
            </div>
            <p className="text-sm text-muted-foreground">Member shares overview</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 border border-border rounded-lg">
              <div className="text-sm text-muted-foreground">Number of Shares</div>
              <div className="text-base font-semibold mt-1">{user.numberOfShares || 0}</div>
            </div>
            <div className="p-4 border border-border rounded-lg">
              <div className="text-sm text-muted-foreground">Value per Share</div>
              <div className="text-base font-semibold mt-1">{formatCurrency(user.shareValue || 0)}</div>
            </div>
            <div className="p-4 border border-border rounded-lg">
              <div className="text-sm text-muted-foreground">Total Share Value</div>
              <div className="text-base font-semibold mt-1 text-primary">
                {formatCurrency(user.totalShareValue || 0)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6 md:col-span-2">
        <div className="border-b pb-4">
          <div className="flex items-center space-x-2 mb-2">
            <CreditCard className="h-4 w-4 text-primary" />
            <h2 className="text-xl font-semibold">Linked Payout Accounts</h2>
          </div>
          <p className="text-sm text-muted-foreground">Accounts used for disbursements and collections.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {hasMobileMoney && (
            <PayoutBlock
              title="Mobile Money"
              rows={[
                { label: "Provider", value: user.mobileMoneyProvider },
                { label: "Number", value: user.mobileMoneyNumber },
              ]}
            />
          )}
          {hasBank && (
            <PayoutBlock
              title="Bank Account"
              rows={[
                { label: "Bank", value: user.bankName },
                { label: "Account Number", value: user.bankAccountNumber },
                { label: "Account Name", value: user.bankAccountName },
                { label: "Branch", value: user.bankBranch },
              ]}
            />
          )}
          {!hasMobileMoney && !hasBank && (
            <p className="text-sm text-muted-foreground">No payout accounts linked.</p>
          )}
        </div>
      </div>
    </div>
  )
}
