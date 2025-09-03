"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockTransactions, type Transaction } from "@/lib/mock-data"
import { Search, Plus, Eye, TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react"
import Link from "next/link"

export default function TransactionsPage() {
  const [transactions] = useState<Transaction[]>(mockTransactions)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [modeFilter, setModeFilter] = useState<string>("all")

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      (transaction.memberName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (transaction.description?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (transaction.id?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || transaction.type === typeFilter
    const matchesMode = modeFilter === "all" || transaction.mode === modeFilter

    return matchesSearch && matchesType && matchesMode
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "Deposit":
      case "Loan Disbursement":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "Withdrawal":
      case "Loan Repayment":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <ArrowUpDown className="h-4 w-4 text-blue-600" />
    }
  }

  const getTransactionVariant = (type: string) => {
    switch (type) {
      case "Deposit":
      case "Loan Disbursement":
        return "default"
      case "Withdrawal":
        return "destructive"
      case "Loan Repayment":
        return "secondary"
      default:
        return "outline"
    }
  }

  // Calculate statistics
  const totalTransactions = transactions.length
  const totalDeposits = transactions.filter((t) => t.type === "Deposit").length
  const totalWithdrawals = transactions.filter((t) => t.type === "Withdrawal").length
  const totalLoanTransactions = transactions.filter((t) => t.type.includes("Loan")).length

  const totalDepositAmount = transactions
    .filter((t) => t.type === "Deposit" || t.type === "Loan Disbursement")
    .reduce((sum, t) => sum + t.amount, 0)
  const totalWithdrawalAmount = transactions
    .filter((t) => t.type === "Withdrawal" || t.type === "Loan Repayment")
    .reduce((sum, t) => sum + t.amount, 0)
  const netCashFlow = totalDepositAmount - totalWithdrawalAmount

  // Recent transactions (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentTransactions = transactions.filter((t) => new Date(t.date) >= thirtyDaysAgo).slice(0, 10)

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-balance">Transaction Management</h2>
                <p className="text-muted-foreground text-pretty">
                  Monitor all financial transactions, deposits, withdrawals, and loan activities.
                </p>
              </div>
              <Link href="/transactions/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Transaction
                </Button>
              </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalTransactions}</div>
                  <p className="text-xs text-muted-foreground">{totalLoanTransactions} loan-related</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Deposits</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalDeposits}</div>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(totalDepositAmount).replace("UGX", "UGX ")}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Withdrawals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalWithdrawals}</div>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(totalWithdrawalAmount).replace("UGX", "UGX ")}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(netCashFlow).replace("UGX", "UGX ")}</div>
                  <Progress value={netCashFlow > 0 ? 75 : 25} className="mt-2" />
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Search & Filter Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search by member name, transaction ID, or description..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="Deposit">Deposit</SelectItem>
                      <SelectItem value="Withdrawal">Withdrawal</SelectItem>
                      <SelectItem value="Loan Disbursement">Loan Disbursement</SelectItem>
                      <SelectItem value="Loan Repayment">Loan Repayment</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={modeFilter} onValueChange={setModeFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                      <SelectValue placeholder="Mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Modes</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest transactions from the past 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getTransactionIcon(transaction.type)}
                        <div>
                          <div className="font-medium">{transaction.memberName}</div>
                          <div className="text-sm text-muted-foreground">{transaction.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{formatCurrency(transaction.amount)}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(transaction.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Transactions Table */}
            <Card>
              <CardHeader>
                <CardTitle>All Transactions ({filteredTransactions.length})</CardTitle>
                <CardDescription>Complete list of all financial transactions.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Mode</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <div className="font-medium">TXN-{transaction.id.padStart(3, "0")}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{transaction.memberName}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getTransactionIcon(transaction.type)}
                            <Badge variant={getTransactionVariant(transaction.type)}>{transaction.type}</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{formatCurrency(transaction.amount)}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{transaction.mode}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{new Date(transaction.date).toLocaleDateString()}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{formatCurrency(transaction.balance)}</div>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
