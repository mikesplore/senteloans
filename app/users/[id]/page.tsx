"use client"

import type React from "react"
import { useParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockMembers } from "@/lib/mock-data"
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

export default function MemberProfilePage() {
  const params = useParams()
  const memberId = params.id as string

  // Find the member by ID
  const member = mockMembers.find((m) => m.id === memberId)

  if (!member) {
    return (
      <div className="flex h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Member Not Found</h1>
              <p className="text-muted-foreground">The requested member could not be found.</p>
              <Link href="/members">
                <Button className="mt-4">Back to Members</Button>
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

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-4">
              <Link href="/members">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <h1 className="text-3xl font-bold">{member.fullName}</h1>
                  </div>
                  <Link href={`/members/${member.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </Link>
                </div>
                <p className="text-muted-foreground text-pretty">
                  Member ID: {member.memberNumber} • Joined {formatDate(member.joinDate)}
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
                  <span className="text-sm font-medium">Member Status:</span>
                  <Badge variant={member.status === "Active" ? "default" : "secondary"}>{member.status}</Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">KYC Status:</span>
                  <Badge
                    variant={
                      member.kycStatus === "Verified"
                        ? "default"
                        : member.kycStatus === "Pending"
                          ? "outline"
                          : "destructive"
                    }
                  >
                    {member.kycStatus}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">Loan Officer:</span>
                  <span className="text-sm">{member.loanOfficer}</span>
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
                    <p className="text-sm font-medium">{member.fullName}</p>
                  </div>
                  <div>
                    <Label>National ID</Label>
                    <p className="text-sm font-medium">{member.nationalId}</p>
                  </div>
                  <div>
                    <Label>Date of Birth</Label>
                    <p className="text-sm font-medium">{formatDate(member.dateOfBirth)}</p>
                  </div>
                  <div>
                    <Label>Gender</Label>
                    <p className="text-sm font-medium">{member.gender}</p>
                  </div>
                  <div>
                    <Label>Marital Status</Label>
                    <p className="text-sm font-medium">{member.maritalStatus}</p>
                  </div>
                  <div>
                    <Label>Member Type</Label>
                    <p className="text-sm font-medium">{member.memberType}</p>
                  </div>
                  <div>
                    <Label>Member Number</Label>
                    <p className="text-sm font-medium">{member.memberNumber}</p>
                  </div>
                  <div>
                    <Label>Join Date</Label>
                    <p className="text-sm font-medium">{formatDate(member.joinDate)}</p>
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
                    <p className="text-sm font-medium">{member.phoneNumber}</p>
                  </div>
                  {member.email && (
                    <div>
                      <Label>Email Address</Label>
                      <p className="text-sm font-medium">{member.email}</p>
                    </div>
                  )}
                  <div>
                    <Label>Location</Label>
                    <p className="text-sm font-medium">
                      {member.village}, {member.district}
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
                    <p className="text-sm font-medium">{member.occupation}</p>
                  </div>
                  <div>
                    <Label>Monthly Income</Label>
                    <p className="text-sm font-medium">{formatCurrency(member.monthlyIncome)}</p>
                  </div>
                </div>
              </div>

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
                    <p className="text-sm font-medium">{member.numberOfShares} shares</p>
                  </div>
                  <div>
                    <Label>Value per Share</Label>
                    <p className="text-sm font-medium">{formatCurrency(member.shareValue)}</p>
                  </div>
                  <div>
                    <Label>Total Share Value</Label>
                    <p className="text-sm font-medium text-primary">{formatCurrency(member.totalShareValue)}</p>
                  </div>
                </div>
              </div>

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
                    <p className="text-sm font-medium">{member.nextOfKinName}</p>
                  </div>
                  <div>
                    <Label>Relationship</Label>
                    <p className="text-sm font-medium">{member.nextOfKinRelationship}</p>
                  </div>
                  <div>
                    <Label>Phone Number</Label>
                    <p className="text-sm font-medium">{member.nextOfKinPhone}</p>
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
                <p className="text-sm text-muted-foreground">Member identification documents</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <Label>Passport Photo</Label>
                  <div className="mt-2 border border-border rounded-lg p-4">
                    <Image
                      src={member.passportPhoto || "/placeholder.svg?height=150&width=120&query=passport photo"}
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
                      src={member.nationalIdFront || "/placeholder.svg?height=120&width=200&query=national ID front"}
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
                      src={member.nationalIdBack || "/placeholder.svg?height=120&width=200&query=national ID back"}
                      alt="National ID Back"
                      width={200}
                      height={120}
                      className="mx-auto rounded-md object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Account Summary */}
            <div className="space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-semibold">Account Summary</h2>
                <p className="text-sm text-muted-foreground">Quick overview of member's financial activity</p>
              </div>

              <div className="grid md:grid-cols-4 gap-4">
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Share Value</span>
                  </div>
                  <span className="text-sm font-medium">{formatCurrency(member.totalShareValue)}</span>
                </div>
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center">
                    <PiggyBank className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Savings Balance</span>
                  </div>
                  <span className="text-sm font-medium">UGX 850,000</span>
                </div>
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

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button variant="outline">
                <CreditCard className="h-4 w-4 mr-2" />
                View Loans
              </Button>
              <Button variant="outline">
                <PiggyBank className="h-4 w-4 mr-2" />
                View Savings
              </Button>
              <Link href={`/members/${member.id}/edit`}>
                <Button>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Member
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{children}</span>
}
