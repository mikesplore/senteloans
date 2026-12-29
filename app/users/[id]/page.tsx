"use client"

import type React from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useClientProfile } from "./use-client-profile"
import { useClientActions } from "./use-client-actions"
import { ProfileHeader } from "./profile-header"
import { ProfileStatus } from "./profile-status"
import { ProfileDetails } from "./profile-details"
import { ProfileDocuments } from "./profile-documents"

function ProfileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}

export default function UserProfilePage() {
  const params = useParams()
  const userId = params.id as string
  const profile = useClientProfile(userId)
  const actions = useClientActions({
    userId,
    user: profile.user,
    setUser: profile.setUser,
    setKycPending: profile.setKycPending,
  })
  const { user, session } = profile

  if (profile.loading) {
    return (
      <ProfileFrame>
        <div className="text-center">
          <p>Loading...</p>
        </div>
      </ProfileFrame>
    )
  }

  if (!user) {
    const notFoundTerm = session?.institution?.config?.clientTerminology || "User"
    return (
      <ProfileFrame>
        <div className="text-center">
          {profile.error && <p className="text-sm text-red-600 mb-2">{profile.error}</p>}
          <h1 className="text-2xl font-bold">{notFoundTerm} Not Found</h1>
          <p className="text-muted-foreground">The requested {notFoundTerm.toLowerCase()} could not be found.</p>
          <Link href="/users">
            <Button className="mt-4">Back to {notFoundTerm}s</Button>
          </Link>
        </div>
      </ProfileFrame>
    )
  }

  const clientTerm = session?.institution?.config?.clientTerminology || "User"
  const hasSharesFeature = session?.institution?.config?.modules?.shares
  const showShares = Boolean(hasSharesFeature || (user.numberOfShares && user.numberOfShares > 0))
  const hasSavings = Boolean(session?.institution?.config?.modules?.savings)

  return (
    <ProfileFrame>
      <div className="max-w-6xl mx-auto space-y-6">
        <ProfileHeader
          user={user}
          clientTerm={clientTerm}
          hasSavings={hasSavings}
          primarySavingsId={profile.primarySavingsId}
          loadingSavings={profile.loadingSavings}
          enableLoading={actions.enableLoading}
          enableError={actions.enableError}
          generatedPassword={actions.generatedPassword}
          copied={actions.copied}
          onEnableLogin={actions.handleEnableClientLogin}
          onCopyPassword={actions.copyPassword}
        />

        <ProfileStatus
          user={user}
          clientTerm={clientTerm}
          showShares={showShares}
          hasSavings={hasSavings}
          savingsBalance={profile.savingsBalance}
          activeLoansCount={profile.activeLoansCount}
          outstandingBalance={profile.outstandingBalance}
        />

        <ProfileDetails user={user} clientTerm={clientTerm} showShares={showShares} />

        <ProfileDocuments
          user={user}
          clientTerm={clientTerm}
          kycPending={profile.kycPending}
          kycLoading={profile.kycLoading}
          actionBusy={actions.actionBusy}
          rejectReason={actions.rejectReason}
          onRejectReasonChange={actions.setRejectReason}
          onApproveKyc={actions.handleApproveKyc}
          onRejectKyc={actions.handleRejectKyc}
          showCollateral={session?.institution?.type === "money-lender"}
        />
      </div>
    </ProfileFrame>
  )
}
