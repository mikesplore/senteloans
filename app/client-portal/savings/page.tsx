"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getCurrentInstitutionClients, getCurrentInstitutionTransactions } from "@/lib/mock-data"
import { getSession } from "@/lib/session"
import { Plus, Download, TrendingUp, ArrowUpRight, ArrowDownRight, History } from "lucide-react"
import { useRouter } from "next/navigation"

export default function ClientSavingsPage() {
  const [session, setSession] = useState(null)
  const [currentClient, setCurrentClient] = useState(null)
  const [clientTransactions, setClientTransactions] = useState([])
  const [transactionFilter, setTransactionFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const sessionData = getSession()
    if (!sessionData) {
      router.push("/client-login")
      return
    }

    setSession(sessionData)

    const clients = getCurrentInstitutionClients()
    const client = clients[0]
    setCurrentClient(client)

    if (client) {
      const transactions = getCurrentInstitutionTransactions().filter((tx) => tx.clientId === client.id)
      setClientTransactions(transactions)
    }

    setIsLoading(false)
  }, [router])

  const getFilteredTransactions = () => {
    let filtered = [...clientTransactions]

    if (transactionFilter !== "all") {
      filtered = filtered.filter((tx) => tx.type.toLowerCase() === transactionFilter)
    }

    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  const filteredTransactions = getFilteredTransactions()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Savings</h1>
          <p className="text-gray-600">Track your savings and transaction history</p>
        </div>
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
              <p className="text-2xl font-bold text-primary">UGX 2,500K</p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">This Month</p>
              <p className="text-lg font-semibold text-green-600 flex items-center">
                <TrendingUp className="h-4 w-4 mr-1" />
                +UGX 150K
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
    </div>
  )
}
