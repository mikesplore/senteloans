"use client"
import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { getCurrentInstitutionClients, getCurrentInstitutionTransactions } from "@/lib/mock-data"
import { getSession } from "@/lib/session"
import { ArrowLeft, PiggyBank, TrendingUp, TrendingDown, Calendar, ArrowUpRight, ArrowDownLeft } from "lucide-react"
import Link from "next/link"

export default function UserSavingsPage() {
  const params = useParams()
  const userId = params.id as string
  const [user, setUser] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sessionData = getSession()
    if (sessionData) {
      setSession(sessionData)
      const clients = getCurrentInstitutionClients()
      const foundUser = clients.find((c) => c.id === userId)
      setUser(foundUser)

      // Get savings transactions for this specific user
      const allTransactions = getCurrentInstitutionTransactions()
      const userSavingsTransactions = allTransactions.filter(
        (transaction) => transaction.memberId === userId && transaction.accountType === "Savings",
      )
      setTransactions(userSavingsTransactions)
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

  // Calculate savings summary
  const deposits = transactions.filter((t) => t.transactionType === "Deposit")
  const withdrawals = transactions.filter((t) => t.transactionType === "Withdrawal")
  const totalDeposits = deposits.reduce((sum, t) => sum + t.amount, 0)
  const totalWithdrawals = withdrawals.reduce((sum, t) => sum + t.amount, 0)
  const currentBalance = totalDeposits - totalWithdrawals

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-4">
              <Link href={`/users/${userId}`}>
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <PiggyBank className="h-5 w-5" />
                  <h1 className="text-3xl font-bold">Savings Overview</h1>
                </div>
                <p className="text-muted-foreground text-pretty">
                  {clientTerm}: {user.fullName} • {clientTerm} ID: {user.clientNumber}
                </p>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center">
                  <PiggyBank className="h-4 w-4 mr-2 text-green-500" />
                  <span className="text-sm">Current Balance</span>
                </div>
                <span className="text-sm font-medium">{formatCurrency(currentBalance)}</span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2 text-green-500" />
                  <span className="text-sm">Total Deposits</span>
                </div>
                <span className="text-sm font-medium">{formatCurrency(totalDeposits)}</span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center">
                  <TrendingDown className="h-4 w-4 mr-2 text-red-500" />
                  <span className="text-sm">Total Withdrawals</span>
                </div>
                <span className="text-sm font-medium">{formatCurrency(totalWithdrawals)}</span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-sm">Transactions</span>
                </div>
                <span className="text-sm font-medium">{transactions.length}</span>
              </div>
            </div>

            {/* Transaction History */}
            <div className="space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-semibold">Transaction History</h2>
                <p className="text-sm text-muted-foreground">
                  Complete savings transaction history for {user.fullName}
                </p>
              </div>

              {transactions.length === 0 ? (
                <div className="text-center py-8">
                  <PiggyBank className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No Transactions Found</h3>
                  <p className="text-muted-foreground">
                    This {clientTerm.toLowerCase()} has no savings transaction history.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((transaction) => (
                      <div key={transaction.id} className="border border-border rounded-lg p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {transaction.transactionType === "Deposit" ? (
                              <ArrowUpRight className="h-5 w-5 text-green-500" />
                            ) : (
                              <ArrowDownLeft className="h-5 w-5 text-red-500" />
                            )}
                            <div>
                              <h3 className="font-semibold">{transaction.transactionType}</h3>
                              <p className="text-sm text-muted-foreground">Transaction ID: {transaction.id}</p>
                            </div>
                          </div>
                          <Badge variant={transaction.transactionType === "Deposit" ? "default" : "outline"}>
                            {transaction.transactionType}
                          </Badge>
                        </div>

                        <div className="grid md:grid-cols-4 gap-4">
                          <div>
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Amount
                            </span>
                            <p
                              className={`text-sm font-medium ${
                                transaction.transactionType === "Deposit" ? "text-green-600" : "text-red-600"
                              }`}
                            >
                              {transaction.transactionType === "Deposit" ? "+" : "-"}
                              {formatCurrency(transaction.amount)}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Payment Mode
                            </span>
                            <p className="text-sm font-medium">{transaction.paymentMode}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Date
                            </span>
                            <p className="text-sm font-medium">{formatDate(transaction.date)}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Description
                            </span>
                            <p className="text-sm font-medium">{transaction.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
