"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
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
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  Download,
  Bell,
  Settings,
  Eye,
  EyeOff,
  TrendingUp,
  CalendarIcon,
  Filter,
  BarChart3,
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
  const [selectedLoan, setSelectedLoan] = useState(null)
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
      <div className="mobile-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary-foreground text-primary font-semibold text-sm">
                {currentClient?.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-base font-semibold">{currentClient?.fullName}</h1>
              <p className="text-xs opacity-90">{institution?.name}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="ghost" className="text-primary-foreground">
              <Bell className="h-4 w-4" />
            </Button>
            <Link href="/client-portal/profile">
              <Button size="sm" variant="ghost" className="text-primary-foreground">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-muted">
            <TabsTrigger value="overview" className="mobile-tab text-xs">
              Overview
            </TabsTrigger>
            <TabsTrigger value="loans" className="mobile-tab text-xs">
              Loans
            </TabsTrigger>
            {hasSavings && (
              <TabsTrigger value="savings" className="mobile-tab text-xs">
                Savings
              </TabsTrigger>
            )}
            <TabsTrigger value="profile" className="mobile-tab text-xs">
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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
                  <p className="stat-label">
                    {financialSummary.activeLoans} active {financialSummary.activeLoans === 1 ? "loan" : "loans"}
                  </p>
                  {financialSummary.totalPrincipal > 0 && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span>Repaid</span>
                        <span>{financialSummary.repaymentProgress.toFixed(0)}%</span>
                      </div>
                      <Progress value={financialSummary.repaymentProgress} className="h-1" />
                    </div>
                  )}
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

              <Card className="financial-card">
                <CardHeader>
                  <CardTitle className="text-base flex items-center">
                    <BarChart3 className="h-4 w-4 mr-2 text-primary" />
                    Financial Health
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="stat-value text-green-600">Good</div>
                  <p className="stat-label">Based on payment history</p>
                </CardContent>
              </Card>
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
                {!isMoneyLender && currentClient.loanOfficer && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Loan Officer</span>
                    <span className="text-sm font-medium">{currentClient.loanOfficer}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm">Member Since</span>
                  <span className="text-sm font-medium">{currentClient.joinDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Credit Score</span>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    750 - Excellent
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {nextPayment && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="pt-4">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-orange-800">Next Payment Due</p>
                      <p className="text-xs text-orange-600">
                        {nextPayment.nextPaymentDate} - UGX {(nextPayment.monthlyPayment / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white">
                      Pay Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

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
                        <p className="text-xs text-muted-foreground">
                          Bal: UGX {(transaction.balance / 1000).toFixed(0)}K
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {filteredTransactions.length > 5 && (
                  <Button
                    variant="outline"
                    className="w-full mt-3 bg-transparent"
                    onClick={() => setActiveTab("savings")}
                  >
                    View All Transactions
                  </Button>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Link href="/client-portal/apply-loan">
                <Button className="h-12 bg-primary hover:bg-primary/90 w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Apply for Loan
                </Button>
              </Link>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="h-12 bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Get Statement
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <h4 className="font-medium">Generate Statement</h4>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Date Range (Optional)</label>
                      <div className="flex space-x-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="flex-1 justify-start text-left font-normal bg-transparent"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {dateRange.from ? format(dateRange.from, "MMM dd") : "From"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={dateRange.from}
                              onSelect={(date) => setDateRange((prev) => ({ ...prev, from: date }))}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="flex-1 justify-start text-left font-normal bg-transparent"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {dateRange.to ? format(dateRange.to, "MMM dd") : "To"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={dateRange.to}
                              onSelect={(date) => setDateRange((prev) => ({ ...prev, to: date }))}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <Button onClick={generateStatement} className="w-full">
                      Generate PDF Statement
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </TabsContent>

          <TabsContent value="loans" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">My Loans</h3>
              <Link href="/client-portal/apply-loan">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Apply
                </Button>
              </Link>
            </div>

            {clientLoans.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No loans yet</h3>
                  <p className="text-muted-foreground mb-4">Apply for your first loan to get started</p>
                  <Link href="/client-portal/apply-loan">
                    <Button>Apply for Loan</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              clientLoans.map((loan) => (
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

                    {loan.status === "Disbursed" && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Repayment Progress</span>
                          <span>
                            {Math.round(
                              ((loan.principalAmount - loan.outstandingBalance) / loan.principalAmount) * 100,
                            )}
                            %
                          </span>
                        </div>
                        <Progress
                          value={((loan.principalAmount - loan.outstandingBalance) / loan.principalAmount) * 100}
                          className="h-2"
                        />
                      </div>
                    )}

                    {loan.nextPaymentDate && (
                      <div className="flex items-center justify-between p-2 bg-muted rounded">
                        <span className="text-sm">Next Payment</span>
                        <span className="text-sm font-medium">{loan.nextPaymentDate}</span>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Link href={`/client-portal/loan-details/${loan.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          View Details
                        </Button>
                      </Link>
                      {loan.status === "Disbursed" && loan.nextPaymentDate && (
                        <Button size="sm" className="flex-1">
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay Now
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {hasSavings && (
            <TabsContent value="savings" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">My Savings</h3>
                <div className="flex space-x-2">
                  <Select value={transactionFilter} onValueChange={setTransactionFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Filter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="deposit">Deposits</SelectItem>
                      <SelectItem value="withdrawal">Withdrawals</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline">
                    <History className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Savings Account</CardTitle>
                  <CardDescription>Primary savings account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-muted-foreground text-sm">Available Balance</p>
                      <p className="text-2xl font-bold text-primary">
                        UGX {(financialSummary.totalSavings / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">This Month</p>
                      <p className="text-lg font-semibold text-green-600 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        +UGX {(financialSummary.monthlyGrowth / 1000).toFixed(0)}K
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Savings Goal Progress</span>
                      <span>83%</span>
                    </div>
                    <Progress value={83} className="h-2" />
                    <p className="text-xs text-muted-foreground">UGX 500K remaining to reach your goal</p>
                  </div>

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      <Plus className="h-4 w-4 mr-2" />
                      Deposit
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                      <Download className="h-4 w-4 mr-2" />
                      Withdraw
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {filteredTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50"
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`h-10 w-10 rounded-full flex items-center justify-center ${
                              transaction.type === "Deposit" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                            }`}
                          >
                            {transaction.type === "Deposit" ? (
                              <ArrowDownRight className="h-5 w-5" />
                            ) : (
                              <ArrowUpRight className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{transaction.type}</p>
                            <p className="text-xs text-muted-foreground">
                              {transaction.date} • {transaction.mode}
                            </p>
                            {transaction.description && (
                              <p className="text-xs text-muted-foreground">{transaction.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={`text-sm font-medium ${
                              transaction.type === "Deposit" ? "text-green-600" : "text-red-600"
                            }`}
                          >
                            {transaction.type === "Deposit" ? "+" : "-"}UGX {(transaction.amount / 1000).toFixed(0)}K
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Balance: UGX {(transaction.balance / 1000).toFixed(0)}K
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {filteredTransactions.length === 0 && (
                    <div className="text-center py-8">
                      <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No transactions found</h3>
                      <p className="text-muted-foreground">Try adjusting your filter settings</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{currentClient.fullName}</p>
                    <p className="text-xs text-muted-foreground">Full Name</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{currentClient.phoneNumber}</p>
                    <p className="text-xs text-muted-foreground">Phone Number</p>
                  </div>
                </div>
                {currentClient.email && (
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{currentClient.email}</p>
                      <p className="text-xs text-muted-foreground">Email Address</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      {currentClient.village}, {currentClient.district}
                    </p>
                    <p className="text-xs text-muted-foreground">Location</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button className="w-full bg-transparent" variant="outline">
              Update Profile Information
            </Button>

            <Button
              className="w-full"
              variant="destructive"
              onClick={() => {
                localStorage.removeItem("senteloans_session")
                router.push("/")
              }}
            >
              Sign Out
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
