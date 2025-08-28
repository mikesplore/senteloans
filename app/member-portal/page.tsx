"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { mockMembers, mockLoans, mockSavingsAccounts, mockTransactions } from "@/lib/mock-data"
import {
  User,
  CreditCard,
  PiggyBank,
  History,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  Download,
} from "lucide-react"

// Mock current member (in real app, this would come from auth)
const currentMember = mockMembers[0]
const memberLoans = mockLoans.filter((loan) => loan.memberId === currentMember.id)
const memberSavings = mockSavingsAccounts.filter((account) => account.memberId === currentMember.id)
const memberTransactions = mockTransactions.filter((transaction) => transaction.memberId === currentMember.id)

export default function MemberPortalPage() {
  const [activeTab, setActiveTab] = useState("overview")

  const totalSavings = memberSavings.reduce((sum, account) => sum + account.totalBalance, 0)
  const totalLoans = memberLoans.reduce((sum, loan) => sum + loan.outstandingBalance, 0)

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center space-x-3">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-primary-foreground text-primary font-semibold">
              {currentMember.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-lg font-semibold">{currentMember.fullName}</h1>
            <p className="text-sm opacity-90">{currentMember.memberNumber}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="text-xs">
              Overview
            </TabsTrigger>
            <TabsTrigger value="loans" className="text-xs">
              Loans
            </TabsTrigger>
            <TabsTrigger value="savings" className="text-xs">
              Savings
            </TabsTrigger>
            <TabsTrigger value="profile" className="text-xs">
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <PiggyBank className="h-4 w-4 mr-2" />
                    Total Savings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold">UGX {(totalSavings / 1000).toFixed(0)}K</div>
                  <p className="text-xs text-muted-foreground">Across {memberSavings.length} accounts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Outstanding Loans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold">UGX {(totalLoans / 1000).toFixed(0)}K</div>
                  <p className="text-xs text-muted-foreground">{memberLoans.length} active loans</p>
                </CardContent>
              </Card>
            </div>

            {/* Account Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Account Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Member Status</span>
                  <Badge variant={currentMember.status === "Active" ? "default" : "secondary"}>
                    {currentMember.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">KYC Verification</span>
                  <Badge variant={currentMember.kycStatus === "Verified" ? "default" : "outline"}>
                    {currentMember.kycStatus === "Verified" && <CheckCircle className="w-3 h-3 mr-1" />}
                    {currentMember.kycStatus === "Pending" && <Clock className="w-3 h-3 mr-1" />}
                    {currentMember.kycStatus}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Loan Officer</span>
                  <span className="text-sm font-medium">{currentMember.loanOfficer}</span>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {memberTransactions.slice(0, 3).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`h-2 w-2 rounded-full ${
                            transaction.type === "Deposit" ? "bg-green-500" : "bg-blue-500"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium">{transaction.type}</p>
                          <p className="text-xs text-muted-foreground">{transaction.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">UGX {(transaction.amount / 1000).toFixed(0)}K</p>
                        <p className="text-xs text-muted-foreground">{transaction.mode}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Button className="h-12">
                <Plus className="h-4 w-4 mr-2" />
                Apply for Loan
              </Button>
              <Button variant="outline" className="h-12 bg-transparent">
                <Download className="h-4 w-4 mr-2" />
                Download Statement
              </Button>
            </div>
          </TabsContent>

          {/* Loans Tab */}
          <TabsContent value="loans" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">My Loans</h3>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Apply
              </Button>
            </div>

            {memberLoans.map((loan) => (
              <Card key={loan.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{loan.loanProduct}</CardTitle>
                    <Badge
                      variant={
                        loan.status === "Disbursed"
                          ? "default"
                          : loan.status === "Applied"
                            ? "outline"
                            : loan.status === "Defaulted"
                              ? "destructive"
                              : "secondary"
                      }
                    >
                      {loan.status}
                    </Badge>
                  </div>
                  <CardDescription>Application ID: {loan.applicationId}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Principal Amount</p>
                      <p className="font-medium">UGX {(loan.principalAmount / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Outstanding</p>
                      <p className="font-medium">UGX {(loan.outstandingBalance / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Interest Rate</p>
                      <p className="font-medium">{loan.interestRate}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Tenure</p>
                      <p className="font-medium">{loan.tenure} months</p>
                    </div>
                  </div>
                  {loan.nextPaymentDate && (
                    <div className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">Next Payment</span>
                      <span className="text-sm font-medium">{loan.nextPaymentDate}</span>
                    </div>
                  )}
                  {loan.overdueDays > 0 && (
                    <div className="flex items-center space-x-2 text-destructive">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm">Overdue by {loan.overdueDays} days</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Savings Tab */}
          <TabsContent value="savings" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">My Savings</h3>
              <Button size="sm" variant="outline">
                <History className="h-4 w-4 mr-2" />
                History
              </Button>
            </div>

            {memberSavings.map((account) => (
              <Card key={account.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{account.accountType} Savings</CardTitle>
                    <Badge variant={account.status === "Active" ? "default" : "secondary"}>{account.status}</Badge>
                  </div>
                  <CardDescription>Account: {account.accountNumber}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Available Balance</p>
                      <p className="text-xl font-bold">UGX {(account.availableBalance / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Balance</p>
                      <p className="text-xl font-bold">UGX {(account.totalBalance / 1000).toFixed(0)}K</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">Account Opened</span>
                    <span className="text-sm font-medium">{account.openDate}</span>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {memberTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            transaction.type === "Deposit" ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                          }`}
                        >
                          {transaction.type === "Deposit" ? (
                            <DollarSign className="h-4 w-4" />
                          ) : (
                            <CreditCard className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{transaction.type}</p>
                          <p className="text-xs text-muted-foreground">
                            {transaction.date} • {transaction.mode}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">UGX {(transaction.amount / 1000).toFixed(0)}K</p>
                        <p className="text-xs text-muted-foreground">
                          Bal: UGX {(transaction.balance / 1000).toFixed(0)}K
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{currentMember.fullName}</p>
                    <p className="text-xs text-muted-foreground">Full Name</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{currentMember.phoneNumber}</p>
                    <p className="text-xs text-muted-foreground">Phone Number</p>
                  </div>
                </div>
                {currentMember.email && (
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{currentMember.email}</p>
                      <p className="text-xs text-muted-foreground">Email Address</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      {currentMember.village}, {currentMember.district}
                    </p>
                    <p className="text-xs text-muted-foreground">Location</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{currentMember.joinDate}</p>
                    <p className="text-xs text-muted-foreground">Member Since</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Employment Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium">{currentMember.occupation}</p>
                  <p className="text-xs text-muted-foreground">Occupation</p>
                </div>
                <div>
                  <p className="text-sm font-medium">UGX {(currentMember.monthlyIncome / 1000).toFixed(0)}K</p>
                  <p className="text-xs text-muted-foreground">Monthly Income</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Account Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium">{currentMember.memberNumber}</p>
                  <p className="text-xs text-muted-foreground">Member Number</p>
                </div>
                <div>
                  <p className="text-sm font-medium">{currentMember.nationalId}</p>
                  <p className="text-xs text-muted-foreground">National ID</p>
                </div>
                <div>
                  <p className="text-sm font-medium">{currentMember.loanOfficer}</p>
                  <p className="text-xs text-muted-foreground">Assigned Loan Officer</p>
                </div>
              </CardContent>
            </Card>

            <Button className="w-full bg-transparent" variant="outline">
              Update Profile Information
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
