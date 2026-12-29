import type React from "react"
import Image from "next/image"
import { Clock, FileText, Shield } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ClientProfileView } from "./profile-mapper"
import type { KycPendingItem } from "./use-client-profile"
import { Label } from "./profile-ui"

interface ProfileDocumentsProps {
  user: ClientProfileView
  clientTerm: string
  kycPending: KycPendingItem[]
  kycLoading: boolean
  actionBusy: boolean
  rejectReason: string
  onRejectReasonChange: (value: string) => void
  onApproveKyc: (pendingId: string) => void
  onRejectKyc: (pendingId: string) => void
  showCollateral: boolean
}

function IdentityImage({
  label,
  src,
  fallback,
  width,
  height,
}: {
  label: string
  src: string
  fallback: string
  width: number
  height: number
}) {
  return (
    <div className="text-center">
      <Label>{label}</Label>
      <div className="mt-2 border border-border rounded-lg p-4">
        <Image src={src || fallback} alt={label} width={width} height={height} className="mx-auto rounded-md object-cover" />
      </div>
    </div>
  )
}

function CollateralSlot({
  label,
  hint,
  src,
  uploadLabel,
}: {
  label: string
  hint: string
  src: string | null
  uploadLabel: string
}) {
  return (
    <div className="text-center">
      <Label>{label}</Label>
      <p className="text-xs text-muted-foreground mb-2">{hint}</p>
      <div className="mt-2 border border-dashed border-border rounded-lg p-6">
        {src ? (
          <Image src={src} alt={label} width={200} height={120} className="mx-auto rounded-md object-cover" />
        ) : (
          <div className="text-center">
            <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <Button variant="outline" size="sm">
              {uploadLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function KycReview(props: Pick<ProfileDocumentsProps, "kycPending" | "kycLoading" | "actionBusy" | "rejectReason" | "onRejectReasonChange" | "onApproveKyc" | "onRejectKyc">) {
  const { kycPending, kycLoading, actionBusy, rejectReason, onRejectReasonChange, onApproveKyc, onRejectKyc } = props
  if (kycPending.length === 0) return null
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <div className="flex items-center space-x-2 mb-2">
          <Shield className="h-4 w-4 text-primary" />
          <h2 className="text-xl font-semibold">KYC Documents Review</h2>
        </div>
        <p className="text-sm text-muted-foreground">Pending documents submitted for verification</p>
      </div>

      <div className="space-y-4">
        {kycLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          kycPending.map((item) => (
            <div key={item.pendingId} className="border border-border rounded-lg p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      <Clock className="h-3 w-3 mr-1" />
                      {item.docType.replaceAll("_", " ")}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Submitted {new Date(item.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                      View Document →
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={() => onApproveKyc(item.pendingId)} disabled={actionBusy}>
                    Approve
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => onRejectKyc(item.pendingId)} disabled={actionBusy}>
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}

        <div className="border border-border rounded-lg p-4 bg-muted/30">
          <p className="text-sm font-medium mb-2">Rejection Reason (if rejecting)</p>
          <Input
            placeholder="Enter reason for rejection..."
            value={rejectReason}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onRejectReasonChange(e.target.value)}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground mt-2">
            This reason will be shown to the client so they can resubmit with corrections.
          </p>
        </div>
      </div>
    </div>
  )
}

function CollateralDocuments({ user }: { user: ClientProfileView }) {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <div className="flex items-center space-x-2 mb-2">
          <FileText className="h-4 w-4 text-primary" />
          <h2 className="text-xl font-semibold">Collateral Documents</h2>
        </div>
        <p className="text-sm text-muted-foreground">Upload collateral documents required for secured loans</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <CollateralSlot label="Car Logbook" hint="Required for car logbook loans" src={user.carLogbook} uploadLabel="Upload Logbook" />
          <CollateralSlot label="Land Title" hint="Required for land-based loans" src={user.landTitle} uploadLabel="Upload Land Title" />
        </div>
        <div className="space-y-4">
          <CollateralSlot label="Bank Statement" hint="Required for business loans" src={user.bankStatement} uploadLabel="Upload Bank Statement" />
          <CollateralSlot label="Employment Letter" hint="Required for salary loans" src={user.employmentLetter} uploadLabel="Upload Employment Letter" />
        </div>
      </div>

      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="font-medium mb-2">Collateral Requirements by Loan Type:</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>
            • <strong>Car Logbook Loans:</strong> Original vehicle logbook required
          </li>
          <li>
            • <strong>Land Title Loans:</strong> Land title deed or certificate of occupancy
          </li>
          <li>
            • <strong>Business Loans:</strong> 6-month bank statement showing business transactions
          </li>
          <li>
            • <strong>Salary Loans:</strong> Employment letter confirming salary and tenure
          </li>
        </ul>
      </div>
    </div>
  )
}

/** Identity documents, pending KYC review, and collateral for secured lenders. */
export function ProfileDocuments(props: ProfileDocumentsProps) {
  const { user, clientTerm, showCollateral } = props
  return (
    <>
      <div className="space-y-6">
        <div className="border-b pb-4">
          <div className="flex items-center space-x-2 mb-2">
            <FileText className="h-4 w-4 text-primary" />
            <h2 className="text-xl font-semibold">Documents</h2>
          </div>
          <p className="text-sm text-muted-foreground">{clientTerm} identification documents</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <IdentityImage label="Passport Photo" src={user.passportPhoto} fallback="/placeholder.svg?height=150&width=120&query=passport photo" width={120} height={150} />
          <IdentityImage label="National ID (Front)" src={user.nationalIdFront} fallback="/placeholder.svg?height=120&width=200&query=national ID front" width={200} height={120} />
          <IdentityImage label="National ID (Back)" src={user.nationalIdBack} fallback="/placeholder.svg?height=120&width=200&query=national ID back" width={200} height={120} />
        </div>
      </div>

      <KycReview
        kycPending={props.kycPending}
        kycLoading={props.kycLoading}
        actionBusy={props.actionBusy}
        rejectReason={props.rejectReason}
        onRejectReasonChange={props.onRejectReasonChange}
        onApproveKyc={props.onApproveKyc}
        onRejectKyc={props.onRejectKyc}
      />

      {showCollateral && <CollateralDocuments user={user} />}
    </>
  )
}
