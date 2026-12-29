import type React from "react"
import Link from "next/link"
import { CheckCircle2, Circle, CreditCard, DollarSign, PiggyBank, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { ClientProfileView } from "./profile-mapper"
import { formatCurrency } from "./profile-ui"

interface ProfileStatusProps {
  user: ClientProfileView
  clientTerm: string
  showShares: boolean
  hasSavings: boolean
  savingsBalance: number
  activeLoansCount: number
  outstandingBalance: number
}

function OnboardingChecklist({ user }: { user: ClientProfileView }) {
  const kycComplete = Boolean(user.passportPhoto && user.nationalIdFront && user.nationalIdBack)
  const payoutComplete = Boolean(
    (user.mobileMoneyProvider && user.mobileMoneyNumber) ||
      (user.bankName && user.bankAccountNumber && user.bankAccountName && user.bankBranch),
  )
  const notesNokComplete = Boolean(user.notes && user.nextOfKinName && user.nextOfKinPhone)
  const items = [
    {
      key: "kyc",
      label: "Upload KYC documents (Passport photo, National ID front & back)",
      done: kycComplete,
      href: `/users/${user.id}/edit#kyc`,
    },
    {
      key: "payout",
      label: "Add payout account (Mobile Money or Bank Account)",
      done: payoutComplete,
      href: `/users/${user.id}/edit#payout`,
    },
    {
      key: "notes",
      label: "Add notes and next of kin details",
      done: notesNokComplete,
      href: `/users/${user.id}/edit#notes`,
    },
  ] as const

  if (items.every((i) => i.done)) return null

  return (
    <div className="p-4 border border-border rounded-lg bg-muted/30">
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.key} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {i.done ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-sm">{i.label}</span>
            </div>
            {!i.done && (
              <Link href={i.href}>
                <Button size="sm" variant="outline">
                  Complete
                </Button>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Onboarding checklist, status badges, and the account summary tiles. */
export function ProfileStatus({
  user,
  clientTerm,
  showShares,
  hasSavings,
  savingsBalance,
  activeLoansCount,
  outstandingBalance,
}: ProfileStatusProps) {
  return (
    <>
      <div className="space-y-4">
        <div className="border-b pb-4">
          <h2 className="text-xl font-semibold">Onboarding Checklist</h2>
        </div>
        <OnboardingChecklist user={user} />
      </div>

      <div className="space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-xl font-semibold">Status Overview</h2>
        </div>
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">{clientTerm} Status:</span>
            <Badge variant={user.status === "Active" ? "default" : "secondary"}>{user.status}</Badge>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">KYC Status:</span>
            <Badge
              variant={
                user.kycStatus === "Verified" ? "default" : user.kycStatus === "Pending" ? "outline" : "destructive"
              }
            >
              {user.kycStatus}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Loan Officer:</span>
            <span className="text-sm">{user.loanOfficer}</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-xl font-semibold">Account Summary</h2>
          <p className="text-sm text-muted-foreground">
            Quick overview of {clientTerm.toLowerCase()}&apos;s financial activity
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          {showShares && (
            <SummaryTile icon={<TrendingUp className="h-4 w-4 mr-2 text-muted-foreground" />} label="Share Value">
              {formatCurrency(user.totalShareValue || 0)}
            </SummaryTile>
          )}
          {hasSavings && (
            <SummaryTile icon={<PiggyBank className="h-4 w-4 mr-2 text-muted-foreground" />} label="Savings Balance">
              {formatCurrency(savingsBalance)}
            </SummaryTile>
          )}
          <SummaryTile icon={<CreditCard className="h-4 w-4 mr-2 text-muted-foreground" />} label="Active Loans">
            {activeLoansCount}
          </SummaryTile>
          <SummaryTile icon={<DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />} label="Outstanding Balance">
            {formatCurrency(outstandingBalance)}
          </SummaryTile>
        </div>
      </div>
    </>
  )
}

function SummaryTile({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between p-4 border border-border rounded-lg">
      <div className="flex items-center">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-sm font-medium">{children}</span>
    </div>
  )
}
