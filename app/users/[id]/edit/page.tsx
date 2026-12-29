"use client"

import type React from "react"
import { use } from "react"

import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useEditClient } from "./use-edit-client"
import { useEditActions } from "./use-edit-actions"
import { BasicInformationCard, KycDocumentsCard } from "./edit-identity-cards"
import { EmergencyContactCard, LocationCard } from "./edit-contact-cards"
import { PayoutAccountsCard } from "./edit-payout-card"
import { SharesCard, StatusManagementCard } from "./edit-shares-status"

interface UserEditPageProps {
  params: Promise<{
    id: string
  }>
}

function EditFrame({ children }: { children: React.ReactNode }) {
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

export default function UserEditPage({ params }: UserEditPageProps) {
  const { id } = use(params)
  const state = useEditClient(id)
  const actions = useEditActions(state)
  const { formData, docs, docUploading, error, success, saving, loading, user, hasShares, shares, configuredShareValue, terminology } =
    state

  if (loading) {
    return (
      <EditFrame>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </EditFrame>
    )
  }

  if (!user) {
    return notFound()
  }

  return (
    <EditFrame>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/users/${id}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h2 className="text-3xl font-bold text-balance">{terminology.edit}</h2>
            <p className="text-muted-foreground text-pretty">
              Update {terminology.singular.toLowerCase()} information and settings.
            </p>
          </div>
        </div>

        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-2 rounded">{error}</div>}
        {success && (
          <div className="text-sm text-green-700 bg-green-50 border border-green-200 p-2 rounded">{success}</div>
        )}

        <form onSubmit={actions.handleSubmit} className="space-y-6">
          <BasicInformationCard formData={formData} onChange={actions.handleInputChange} />
          <KycDocumentsCard
            docs={docs}
            docUploading={docUploading}
            onDocUpload={actions.handleDocUpload}
          />
          <LocationCard formData={formData} onChange={actions.handleInputChange} />
          <EmergencyContactCard formData={formData} onChange={actions.handleInputChange} />
          <PayoutAccountsCard formData={formData} onChange={actions.handleInputChange} />
          {hasShares && (
            <SharesCard
              formData={formData}
              shares={shares}
              configuredShareValue={configuredShareValue}
              singular={terminology.singular}
              saving={saving}
              onChange={actions.handleInputChange}
              onPurchase={actions.handleSharesPurchaseOnly}
            />
          )}
          <StatusManagementCard formData={formData} onChange={actions.handleInputChange} />

          <div className="flex items-center justify-end space-x-4">
            <Link href={`/users/${id}`}>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : terminology.update}
            </Button>
          </div>
        </form>
      </div>
    </EditFrame>
  )
}
