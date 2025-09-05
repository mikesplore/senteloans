"use client"

import type React from "react"
import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { getCurrentInstitutionClients } from "@/lib/mock-data"
import { getSession } from "@/lib/session"
import {
  ArrowLeft,
  User,
  Phone,
  Briefcase,
  DollarSign,
  Edit,
  CreditCard,
  PiggyBank,
  Users,
  FileText,
  TrendingUp,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function UserProfilePage() {
  const params = useParams()
  const userId = params.id as string
  const [user, setUser] = useState<any>(null)
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sessionData = getSession()
    if (sessionData) {
      setSession(sessionData)
      const clients = getCurrentInstitutionClients()
      const foundUser = clients.find((c) => c.id === userId)
      setUser(foundUser)
    }
    setLoading(false)
  }, [userId])

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="text-center">
              <p>Loading...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (!user) {
    const clientTerm = session?.institution?.config?.clientTerminology || "User"
    return (
      <div className="flex h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold">{clientTerm} Not Found</h1>
              <p className="text-muted-foreground">The requested {clientTerm.toLowerCase()} could not be found.</p>
              <Link href="/users">
                <Button className="mt-4">Back to {clientTerm}s</Button>
              </Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-UG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const clientTerm = session?.institution?.config?.clientTerminology || "User"
  const hasShares = session?.institution?.config?.modules?.shares
  const hasSavings = session?.institution?.config?.modules?.savings

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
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
                    {hasSavings && (
                      <Link href={`/users/${user.id}/savings`}>
                        <Button variant="outline" size="sm">
                          <PiggyBank className="h-4 w-4 mr-2" />
                          View Savings
                        </Button>
                      </Link>
                    )}
                    <Link href={`/users/${user.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    </Link>
                  </div>
                </div>
                <p className="text-muted-foreground text-pretty">
                  {clientTerm} ID: {user.clientNumber} • Joined {formatDate(user.joinDate)}
                </p>
              </div>
            </div>

            {/* Status Overview */}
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
                      user.kycStatus === "Verified"
                        ? "default"
                        : user.kycStatus === "Pending"
                          ? "outline"
                          : "destructive"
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

            {/* Account Summary */}
            <div className="space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-semibold">Account Summary</h2>
                <p className="text-sm text-muted-foreground">
                  Quick overview of {clientTerm.toLowerCase()}'s financial activity
                </p>
              </div>

              <div className="grid md:grid-cols-4 gap-4">
                {hasShares && (
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="text-sm">Share Value</span>
                    </div>
                    <span className="text-sm font-medium">{formatCurrency(user.totalShareValue || 0)}</span>
                  </div>
                )}
                {hasSavings && (
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center">
                      <PiggyBank className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="text-sm">Savings Balance</span>
                    </div>
                    <span className="text-sm font-medium">UGX 850,000</span>
                  </div>
                )}
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center">
                    <CreditCard className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Active Loans</span>
                  </div>
                  <span className="text-sm font-medium">1</span>
                </div>
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Outstanding Balance</span>
                  </div>
                  <span className="text-sm font-medium">UGX 1,500,000</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <User className="h-4 w-4 text-primary" />
                    <h2 className="text-xl font-semibold">Personal Information</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Full Name</Label>
                    <p className="text-sm font-medium">{user.fullName}</p>
                  </div>
                  <div>
                    <Label>National ID</Label>
                    <p className="text-sm font-medium">{user.nationalId}</p>
                  </div>
                  <div>
                    <Label>Date of Birth</Label>
                    <p className="text-sm font-medium">{formatDate(user.dateOfBirth)}</p>
                  </div>
                  <div>
                    <Label>Gender</Label>
                    <p className="text-sm font-medium">{user.gender}</p>
                  </div>
                  <div>
                    <Label>Marital Status</Label>
                    <p className="text-sm font-medium">{user.maritalStatus}</p>
                  </div>
                  <div>
                    <Label>{clientTerm} Type</Label>
                    <p className="text-sm font-medium">{user.clientType}</p>
                  </div>
                  <div>
                    <Label>{clientTerm} Number</Label>
                    <p className="text-sm font-medium">{user.clientNumber}</p>
                  </div>
                  <div>
                    <Label>Join Date</Label>
                    <p className="text-sm font-medium">{formatDate(user.joinDate)}</p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Phone className="h-4 w-4 text-primary" />
                    <h2 className="text-xl font-semibold">Contact Information</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Phone Number</Label>
                    <p className="text-sm font-medium">{user.phoneNumber}</p>
                  </div>
                  {user.email && (
                    <div>
                      <Label>Email Address</Label>
                      <p className="text-sm font-medium">{user.email}</p>
                    </div>
                  )}
                  <div>
                    <Label>Location</Label>
                    <p className="text-sm font-medium">
                      {user.village}, {user.district}
                    </p>
                  </div>
                </div>
              </div>

              {/* Employment Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Briefcase className="h-4 w-4 text-primary" />
                    <h2 className="text-xl font-semibold">Employment Information</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Occupation</Label>
                    <p className="text-sm font-medium">{user.occupation}</p>
                  </div>
                  <div>
                    <Label>Monthly Income</Label>
                    <p className="text-sm font-medium">{formatCurrency(user.monthlyIncome)}</p>
                  </div>
                </div>
              </div>

              {hasShares && (
                <div className="space-y-6">
                  <div className="border-b pb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <h2 className="text-xl font-semibold">Share Information</h2>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Number of Shares</Label>
                      <p className="text-sm font-medium">{user.numberOfShares || 0} shares</p>
                    </div>
                    <div>
                      <Label>Value per Share</Label>
                      <p className="text-sm font-medium">{formatCurrency(user.shareValue || 0)}</p>
                    </div>
                    <div>
                      <Label>Total Share Value</Label>
                      <p className="text-sm font-medium text-primary">{formatCurrency(user.totalShareValue || 0)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Next of Kin Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="h-4 w-4 text-primary" />
                    <h2 className="text-xl font-semibold">Next of Kin Information</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Full Name</Label>
                    <p className="text-sm font-medium">{user.nextOfKinName}</p>
                  </div>
                  <div>
                    <Label>Relationship</Label>
                    <p className="text-sm font-medium">{user.nextOfKinRelationship}</p>
                  </div>
                  <div>
                    <Label>Phone Number</Label>
                    <p className="text-sm font-medium">{user.nextOfKinPhone}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Documents */}
            <div className="space-y-6">
              <div className="border-b pb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <h2 className="text-xl font-semibold">Documents</h2>
                </div>
                <p className="text-sm text-muted-foreground">{clientTerm} identification documents</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <Label>Passport Photo</Label>
                  <div className="mt-2 border border-border rounded-lg p-4">
                    <Image
                      src={user.passportPhoto || "/placeholder.svg?height=150&width=120&query=passport photo"}
                      alt="Passport Photo"
                      width={120}
                      height={150}
                      className="mx-auto rounded-md object-cover"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <Label>National ID (Front)</Label>
                  <div className="mt-2 border border-border rounded-lg p-4">
                    <Image
                      src={user.nationalIdFront || "/placeholder.svg?height=120&width=200&query=national ID front"}
                      alt="National ID Front"
                      width={200}
                      height={120}
                      className="mx-auto rounded-md object-cover"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <Label>National ID (Back)</Label>
                  <div className="mt-2 border border-border rounded-lg p-4">
                    <Image
                      src={user.nationalIdBack || "/placeholder.svg?height=120&width=200&query=national ID back"}
                      alt="National ID Back"
                      width={200}
                      height={120}
                      className="mx-auto rounded-md object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Collateral Documents */}
            {session?.institution?.type === "money-lender" && (
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <h2 className="text-xl font-semibold">Collateral Documents</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Upload collateral documents required for secured loans
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="text-center">
                      <Label>Car Logbook</Label>
                      <p className="text-xs text-muted-foreground mb-2">Required for car logbook loans</p>
                      <div className="mt-2 border border-dashed border-border rounded-lg p-6">
                        {user.carLogbook ? (
                          <Image
                            src={user.carLogbook || "/placeholder.svg"}
                            alt="Car Logbook"
                            width={200}
                            height={120}
                            className="mx-auto rounded-md object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <Button variant="outline" size="sm">
                              Upload Logbook
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-center">
                      <Label>Land Title</Label>
                      <p className="text-xs text-muted-foreground mb-2">Required for land-based loans</p>
                      <div className="mt-2 border border-dashed border-border rounded-lg p-6">
                        {user.landTitle ? (
                          <Image
                            src={user.landTitle || "/placeholder.svg"}
                            alt="Land Title"
                            width={200}
                            height={120}
                            className="mx-auto rounded-md object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <Button variant="outline" size="sm">
                              Upload Land Title
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="text-center">
                      <Label>Bank Statement</Label>
                      <p className="text-xs text-muted-foreground mb-2">Required for business loans</p>
                      <div className="mt-2 border border-dashed border-border rounded-lg p-6">
                        {user.bankStatement ? (
                          <Image
                            src={user.bankStatement || "/placeholder.svg"}
                            alt="Bank Statement"
                            width={200}
                            height={120}
                            className="mx-auto rounded-md object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <Button variant="outline" size="sm">
                              Upload Bank Statement
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-center">
                      <Label>Employment Letter</Label>
                      <p className="text-xs text-muted-foreground mb-2">Required for salary loans</p>
                      <div className="mt-2 border border-dashed border-border rounded-lg p-6">
                        {user.employmentLetter ? (
                          <Image
                            src={user.employmentLetter || "/placeholder.svg"}
                            alt="Employment Letter"
                            width={200}
                            height={120}
                            className="mx-auto rounded-md object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <Button variant="outline" size="sm">
                              Upload Employment Letter
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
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
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{children}</span>
}
