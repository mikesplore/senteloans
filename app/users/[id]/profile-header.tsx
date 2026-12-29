import Link from "next/link"
import { ArrowLeft, CreditCard, Edit, PiggyBank, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ClientProfileView } from "./profile-mapper"
import { Label, formatDate } from "./profile-ui"

interface ProfileHeaderProps {
  user: ClientProfileView
  clientTerm: string
  hasSavings: boolean
  primarySavingsId: string | null
  loadingSavings: boolean
  enableLoading: boolean
  enableError: string | null
  generatedPassword: string | null
  copied: boolean
  onEnableLogin: () => void
  onCopyPassword: () => void
}

/** Title row, quick actions, and the one-time login credentials notice. */
export function ProfileHeader({
  user,
  clientTerm,
  hasSavings,
  primarySavingsId,
  loadingSavings,
  enableLoading,
  enableError,
  generatedPassword,
  copied,
  onEnableLogin,
  onCopyPassword,
}: ProfileHeaderProps) {
  return (
    <>
      <div className="grid gap-6 md:grid-cols-3 items-start">
        <div className="md:col-span-2">
          <div className="flex items-center space-x-4">
            <Link href="/users">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <h1 className="text-3xl font-bold">{user.fullName}</h1>
                </div>
                <div className="flex items-center space-x-2">
                  <Link href={`/users/${user.id}/loans`}>
                    <Button variant="outline" size="sm">
                      <CreditCard className="h-4 w-4 mr-2" />
                      View Loans
                    </Button>
                  </Link>
                  {hasSavings &&
                    (primarySavingsId ? (
                      <Link href={`/savings/${primarySavingsId}`}>
                        <Button variant="outline" size="sm">
                          <PiggyBank className="h-4 w-4 mr-2" />
                          View Savings
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled
                        title={loadingSavings ? "Loading..." : "No savings account found"}
                      >
                        <PiggyBank className="h-4 w-4 mr-2" />
                        View Savings
                      </Button>
                    ))}
                  <Link href={`/users/${user.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </Link>
                  <Button size="sm" onClick={onEnableLogin} disabled={enableLoading || !user.email}>
                    {user.supabaseUserId
                      ? enableLoading
                        ? "Resetting..."
                        : "Reset Client Password"
                      : enableLoading
                        ? "Enabling..."
                        : "Enable Client Login"}
                  </Button>
                </div>
              </div>
              <p className="text-muted-foreground text-pretty">
                {clientTerm} ID: {user.clientNumber} • Joined {formatDate(user.joinDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {(enableError || generatedPassword) && (
        <div className="md:col-span-2">
          <div
            className={[
              "p-4 rounded-md border",
              enableError ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50",
            ].join(" ")}
          >
            {enableError ? (
              <div>
                <div className="text-sm font-semibold text-red-700">Failed to enable client login</div>
                <div className="text-sm text-red-700/90 mt-1">{enableError}</div>
              </div>
            ) : (
              <div>
                <div className="text-sm font-semibold text-green-800">Client login credentials generated</div>
                <div className="text-sm text-green-900 mt-1">
                  Share the temporary password securely with the client. They can log in at <code>/</code> using:
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <Label>Email</Label>
                    <div className="text-sm font-medium break-all">{user.email}</div>
                  </div>
                  <div>
                    <Label>Temporary Password</Label>
                    <div className="flex items-center gap-2">
                      <code className="text-sm px-2 py-1 bg-white/70 border rounded">{generatedPassword}</code>
                      <Button variant="outline" size="sm" onClick={onCopyPassword}>
                        {copied ? "Copied" : "Copy"}
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  Advise the client to change their password after logging in.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
