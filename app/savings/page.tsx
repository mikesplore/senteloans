"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockSavingsAccounts, mockTransactions, type SavingsAccount, type Transaction } from "@/lib/mock-data"
import { Search, Plus, Eye, ArrowUpDown, PiggyBank, TrendingUp, Users, DollarSign } from "lucide-react"
import { TransactionForm } from "@/components/transaction-form"
import { AccountDetailsDialog } from "@/components/account-details-dialog"

export default function SavingsPage() {
  const [accounts] = useState<SavingsAccount[]>(mockSavingsAccounts)
  const [transactions] = useState<Transaction[]>(mockTransactions)
  const [searchTerm, setSearchTerm] = useState("")
  const [accountTypeFilter, setAccountTypeFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedAccount, setSelectedAccount] = useState<SavingsAccount | null>(null)
  const [showTransaction, setShowTransaction] = useState(false)
  const [showAccountDetails, setShowAccountDetails] = useState(false)

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.accountNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = accountTypeFilter === "all" || account.accountType === accountTypeFilter
    const matchesStatus = statusFilter === "all" || account.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })

  const handleViewAccount = (account: SavingsAccount) => {
    setSelectedAccount(account)
    setShowAccountDetails(true)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case "Voluntary":
        return "default"
      case "Fixed":
        return "secondary"
      case "Shares":
        return "outline"
      default:
        return "outline"
    }
  }

  // Calculate statistics
  const totalAccounts = accounts.length
  const activeAccounts = accounts.filter((a) => a.status === "Active").length
  const totalSavings = accounts.reduce((sum, account) => sum + account.totalBalance, 0)
  const averageBalance = totalSavings / totalAccounts
  const recentTransactions = transactions.slice(0, 5)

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
                <h2 className="text-3xl font-bold text-balance">Savings & Transactions</h2>
                <p className="text-muted-foreground text-pretty">
                  Manage member savings accounts, process transactions, and track balances.
                </p>
              </div>
              <Dialog open={showTransaction} onOpenChange={setShowTransaction}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Transaction
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Process Transaction</DialogTitle>
                    <DialogDescription>Record a new deposit or withdrawal transaction.</DialogDescription>
                  </DialogHeader>
                  <TransactionForm onClose={() => setShowTransaction(false)} />
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Accounts</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalAccounts}</div>
                  <p className="text-xs text-muted-foreground">{activeAccounts} active accounts</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
                  <PiggyBank className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalSavings).replace("UGX", "UGX ")}</div>
                  <p className="text-xs text-muted-foreground">Across all accounts</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Balance</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(averageBalance).replace("UGX", "UGX ")}</div>
                  <p className="text-xs text-muted-foreground">Per account</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Month</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{transactions.length}</div>
                  <p className="text-xs text-muted-foreground">Transactions processed</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {/* Savings Accounts */}
              <div className="md:col-span-2 space-y-6">
                {/* Filters */}
                <Card>
                  <CardHeader>
                    <CardTitle>Search & Filter Accounts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          placeholder="Search by member name or account number..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <Select value={accountTypeFilter} onValueChange={setAccountTypeFilter}>
                        <SelectTrigger className="w-full sm:w-40">
                          <SelectValue placeholder="Account Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="Voluntary">Voluntary</SelectItem>
                          <SelectItem value="Fixed">Fixed</SelectItem>
                          <SelectItem value="Shares">Shares</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-40">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Dormant">Dormant</SelectItem>
                          <SelectItem value="Closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Accounts Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Savings Accounts ({filteredAccounts.length})</CardTitle>
                    <CardDescription>Member savings accounts and current balances.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Account</TableHead>
                          <TableHead>Member</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Available Balance</TableHead>
                          <TableHead>Total Balance</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAccounts.map((account) => (
                          <TableRow key={account.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{account.accountNumber}</div>
                                <div className="text-sm text-muted-foreground">
                                  Opened {new Date(account.openDate).toLocaleDateString()}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{account.memberName}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getAccountTypeColor(account.accountType)}>{account.accountType}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{formatCurrency(account.availableBalance)}</div>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{formatCurrency(account.totalBalance)}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={account.status === "Active" ? "default" : "secondary"}>
                                {account.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Button variant="ghost" size="icon" onClick={() => handleViewAccount(account)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon">
                                  <ArrowUpDown className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Transactions */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Latest account activities</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {recentTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">{transaction.memberName}</p>
                            <p className="text-xs text-muted-foreground">
                              {transaction.type} • {transaction.mode}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(transaction.date).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p
                              className={`text-sm font-medium ${
                                transaction.type === "Deposit" || transaction.type === "Loan Disbursement"
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {transaction.type === "Deposit" || transaction.type === "Loan Disbursement" ? "+" : "-"}
                              {formatCurrency(transaction.amount)}
                            </p>
                            <p className="text-xs text-muted-foreground">Bal: {formatCurrency(transaction.balance)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        View All Transactions
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Account Details Dialog */}
      {selectedAccount && (
        <AccountDetailsDialog
          account={selectedAccount}
          open={showAccountDetails}
          onOpenChange={setShowAccountDetails}
        />
      )}
    </div>
  )
}
