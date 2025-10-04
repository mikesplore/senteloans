"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import {
  getCurrentInstitutionDashboardStats,
  getCurrentInstitutionLoans,
  getCurrentInstitutionClients,
} from "@/lib/mock-data"
import { getSession } from "@/lib/session"
import { Users, CreditCard, PiggyBank, TrendingUp, AlertTriangle, CheckCircle, Plus, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function DashboardPage() {
  const [clientTerminology, setClientTerminology] = useState("Members")
  const [institutionName, setInstitutionName] = useState("SACCO")

  const stats = getCurrentInstitutionDashboardStats()
  const recentLoans = getCurrentInstitutionLoans().slice(0, 3)
  const recentMembers = getCurrentInstitutionClients().slice(0, 3)

  useEffect(() => {
    const session = getSession()
    if (session?.institution) {
      const terminology = session.institution.config?.clientTerminology || "Members"
      setClientTerminology(terminology)
      setInstitutionName(session.institution.name)
    }
  }, [])

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-balance">Welcome to {institutionName}</h2>
                <p className="text-muted-foreground text-pretty">
                  Manage your financial institution operations efficiently with real-time insights and streamlined
                  processes.
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Link href="/users/new">
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add {clientTerminology.slice(0, -1)}
                  </Button>
                </Link>
                <Link href="/loans/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Loan
                  </Button>
                </Link>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total {clientTerminology}</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalClients || stats.totalMembers}</div>
                  <p className="text-xs text-muted-foreground">
                    +{stats.newClientsThisMonth || stats.newMembersThisMonth} new this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Loan Portfolio</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">UGX {(stats.totalLoanPortfolio / 1000000).toFixed(1)}M</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.loansApprovedThisMonth} loans approved this month
                  </p>
                </CardContent>
              </Card>

              {stats.totalSavingsPortfolio && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Savings Portfolio</CardTitle>
                    <PiggyBank className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">UGX {(stats.totalSavingsPortfolio / 1000000).toFixed(1)}M</div>
                    <p className="text-xs text-muted-foreground">
                      {stats.totalTransactionsThisMonth} transactions this month
                    </p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Collection Efficiency</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.monthlyCollectionEfficiency}%</div>
                  <Progress value={stats.monthlyCollectionEfficiency} className="mt-2" />
                </CardContent>
              </Card>
            </div>

            {/* Portfolio Health */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Portfolio Health</CardTitle>
                  <CardDescription>Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Active {clientTerminology}</span>
                    <Badge variant="secondary">
                      {stats.activeClients || stats.activeMembers}/{stats.totalClients || stats.totalMembers}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">NPL Ratio</span>
                    <Badge variant={stats.nplRatio > 10 ? "destructive" : "secondary"}>{stats.nplRatio}%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Outstanding Loans</span>
                    <span className="text-sm font-medium">UGX {(stats.outstandingLoans / 1000000).toFixed(1)}M</span>
                  </div>
                  <div className="pt-2 border-t">
                    <Link href="/reports">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        View Detailed Reports
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Loan Applications</CardTitle>
                  <CardDescription>Latest loan requests</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentLoans.map((loan) => (
                      <div key={loan.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{loan.clientName}</p>
                          <p className="text-xs text-muted-foreground">
                            UGX {(loan.principalAmount / 1000).toFixed(0)}K - {loan.loanProduct}
                          </p>
                        </div>
                        <Badge
                          variant={
                            loan.status === "Approved"
                              ? "default"
                              : loan.status === "Disbursed"
                                ? "secondary"
                                : loan.status === "Defaulted"
                                  ? "destructive"
                                  : "outline"
                          }
                        >
                          {loan.status === "Disbursed" && <CheckCircle className="w-3 h-3 mr-1" />}
                          {loan.status === "Defaulted" && <AlertTriangle className="w-3 h-3 mr-1" />}
                          {loan.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t mt-4">
                    <Link href="/loans">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        View All Loans
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Members */}
            <Card>
              <CardHeader>
                <CardTitle>Recent {clientTerminology}</CardTitle>
                <CardDescription>Newly registered {clientTerminology.toLowerCase()}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{member.fullName}</p>
                        <p className="text-xs text-muted-foreground">
                          {member.clientNumber} • {member.district} • {member.occupation}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={member.kycStatus === "Verified" ? "default" : "outline"}>
                          {member.kycStatus}
                        </Badge>
                        <Badge variant="secondary">{member.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t mt-4">
                  <Link href="/users">
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      View All {clientTerminology}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
