"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format } from "date-fns"
import Link from "next/link"
import {
  getCurrentInstitutionClients,
  getCurrentInstitutionLoans,
  getCurrentInstitutionTransactions,
} from "@/lib/mock-data"
import { getSession } from "@/lib/session"
import {
  User,
  CreditCard,
  PiggyBank,
  History,
  CheckCircle,
  Clock,
  Plus,
  Download,
  Eye,
  EyeOff,
  TrendingUp,
  Filter,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import { useRouter } from "next/navigation"

export default function ClientPortalPage() {
  const [activeTab, setActiveTab] = useState("overview")
  const [session, setSession] = useState(null)
  const [currentClient, setCurrentClient] = useState(null)
  const [clientLoans, setClientLoans] = useState([])
  const [clientTransactions, setClientTransactions] = useState([])
  const [showBalance, setShowBalance] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [transactionFilter, setTransactionFilter] = useState("all")
  const [dateRange, setDateRange] = useState({ from: null, to: null })
  const router = useRouter()

  useEffect(() => {
    const sessionData = getSession()
    if (!sessionData) {
      router.push("/client-login")
      return
    }

    setSession(sessionData)

    // Get current client data (in real app, this would be the logged-in client)
    const clients = getCurrentInstitutionClients()
    const client = clients[0] // Mock: use first client as logged-in user
    setCurrentClient(client)

    if (client) {
      // Get client-specific loans and transactions
      const loans = getCurrentInstitutionLoans().filter((loan) => loan.clientId === client.id)
      const transactions = getCurrentInstitutionTransactions().filter((tx) => tx.clientId === client.id)

      setClientLoans(loans)
      setClientTransactions(transactions)
    }

    setIsLoading(false)
  }, [router])

  const calculateFinancialSummary = () => {
    const totalLoans = clientLoans.reduce((sum, loan) => sum + (loan.outstandingBalance || 0), 0)
    const totalPrincipal = clientLoans.reduce((sum, loan) => sum + (loan.principalAmount || 0), 0)
    const totalPaid = totalPrincipal - totalLoans
    const activeLoans = clientLoans.filter((loan) => loan.status === "Disbursed").length

    // Mock savings calculations (in real app, would come from API)
    const totalSavings = hasSavings ? 2500000 : 0
    const monthlyGrowth = hasSavings ? 150000 : 0
    const totalShares = hasShares ? 500000 : 0

    return {
      totalLoans,
      totalPrincipal,
      totalPaid,
      activeLoans,
      totalSavings,
      monthlyGrowth,
      totalShares,
      repaymentProgress: totalPrincipal > 0 ? (totalPaid / totalPrincipal) * 100 : 0,
    }
  }

  const getFilteredTransactions = () => {
    let filtered = [...clientTransactions]

    if (transactionFilter !== "all") {
      filtered = filtered.filter((tx) => tx.type.toLowerCase() === transactionFilter)
    }

    // Sort by date (newest first)
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  const generateStatement = () => {
    // Mock statement generation
    const statement = {
      period:
        dateRange.from && dateRange.to
          ? `${format(dateRange.from, "MMM dd, yyyy")} - ${format(dateRange.to, "MMM dd, yyyy")}`
          : "Last 30 days",
      transactions: getFilteredTransactions(),
      summary: calculateFinancialSummary(),
    }

    // In real app, this would generate and download a PDF
    console.log("Generated statement:", statement)
    alert("Statement generated successfully! (Demo mode)")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your account...</p>
        </div>
      </div>
    )
  }

  if (!session || !currentClient) {
    return null
  }

  const institution = session.institution
  const clientTerminology = institution?.config?.clientTerminology || "Member"
  const isMoneyLender = institution?.type === "money-lender"
  const hasSavings = institution?.config?.modules?.savings
  const hasShares = institution?.config?.modules?.shares

  const financialSummary = calculateFinancialSummary()
  const nextPayment = clientLoans.find((loan) => loan.nextPaymentDate)
  const filteredTransactions = getFilteredTransactions()

  return (
    <div className="min-h-screen bg-background">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {currentClient?.fullName}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hasSavings && (
            <Card className="financial-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  <div className="flex items-center">
                    <PiggyBank className="h-4 w-4 mr-2 text-primary" />
                    Total Savings
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowBalance(!showBalance)}
                    className="h-6 w-6 p-0"
                  >
                    {showBalance ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="stat-value">
                  {showBalance ? `UGX ${(financialSummary.totalSavings / 1000).toFixed(0)}K` : "****"}
                </div>
                <div className="flex items-center space-x-1 mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600" />
                  <p className="stat-label text-green-600">
                    +UGX {(financialSummary.monthlyGrowth / 1000).toFixed(0)}K this month
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="financial-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <CreditCard className="h-4 w-4 mr-2 text-primary" />
                {isMoneyLender ? "Outstanding Debt" : "Active Loans"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="stat-value">
                {showBalance ? `UGX ${(financialSummary.totalLoans / 1000).toFixed(0)}K` : "****"}
              </div>
              <p className="stat-label">{financialSummary.activeLoans} active loans</p>
            </CardContent>
          </Card>

          {hasShares && (
            <Card className="financial-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center">
                  <PieChart className="h-4 w-4 mr-2 text-primary" />
                  Share Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="stat-value">
                  {showBalance ? `UGX ${(financialSummary.totalShares / 1000).toFixed(0)}K` : "****"}
                </div>
                <p className="stat-label">Total shares owned</p>
              </CardContent>
            </Card>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center">
              <User className="h-4 w-4 mr-2" />
              Account Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">{clientTerminology} Status</span>
              <Badge variant={currentClient.status === "Active" ? "default" : "secondary"}>
                {currentClient.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">KYC Verification</span>
              <Badge variant={currentClient.kycStatus === "Verified" ? "default" : "outline"}>
                {currentClient.kycStatus === "Verified" && <CheckCircle className="w-3 h-3 mr-1" />}
                {currentClient.kycStatus === "Pending" && <Clock className="w-3 h-3 mr-1" />}
                {currentClient.kycStatus}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center">
                <History className="h-4 w-4 mr-2" />
                Recent Activity
              </CardTitle>
              <Select value={transactionFilter} onValueChange={setTransactionFilter}>
                <SelectTrigger className="w-24 h-8">
                  <Filter className="h-3 w-3 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="deposit">Deposits</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  <SelectItem value="payment">Payments</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredTransactions.slice(0, 5).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        transaction.type === "Deposit"
                          ? "bg-green-100 text-green-600"
                          : transaction.type === "Withdrawal"
                            ? "bg-red-100 text-red-600"
                            : "bg-blue-100 text-blue-600"
                      }`}
                    >
                      {transaction.type === "Deposit" ? (
                        <ArrowDownRight className="h-4 w-4" />
                      ) : transaction.type === "Withdrawal" ? (
                        <ArrowUpRight className="h-4 w-4" />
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
                    <p
                      className={`text-sm font-medium ${
                        transaction.type === "Deposit"
                          ? "text-green-600"
                          : transaction.type === "Withdrawal"
                            ? "text-red-600"
                            : "text-blue-600"
                      }`}
                    >
                      {transaction.type === "Deposit" ? "+" : "-"}UGX {(transaction.amount / 1000).toFixed(0)}K
                    </p>
                    <p className="text-xs text-muted-foreground">Bal: UGX {(transaction.balance / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/client-portal/apply-loan">
            <Button className="h-12 bg-primary hover:bg-primary/90 w-full">
              <Plus className="h-4 w-4 mr-2" />
              Apply for Loan
            </Button>
          </Link>
          <Button variant="outline" className="h-12 bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Get Statement
          </Button>
        </div>
      </div>
    </div>
  )
}
