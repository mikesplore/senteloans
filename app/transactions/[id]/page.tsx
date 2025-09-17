"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Calendar, CreditCard, User, Receipt, Hash, CheckCircle2, AlertTriangle } from "lucide-react"

export default function TransactionDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [tx, setTx] = useState<any | null>(null)

  useEffect(() => {
    let abort = false
    ;(async () => {
      setLoading(true)
      setError("")
      try {
        const res = await fetch(`/api/institution/transactions/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Failed to load transaction")
        if (abort) return
        setTx(data.transaction)
      } catch (e: any) {
        if (!abort) setError(e?.message || "Failed to load transaction")
      } finally {
        if (!abort) setLoading(false)
      }
    })()
    return () => { abort = true }
  }, [id])

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-UG", { style: "currency", currency: "UGX", minimumFractionDigits: 0 }).format(amount)

  const formatDateTime = (dateString: string) =>
    new Date(dateString).toLocaleString("en-UG", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })

  const statusVariant = (status?: string) => {
    switch (status) {
      case "Completed":
        return "default"
      case "Pending":
        return "secondary"
      case "Failed":
      case "Reversed":
        return "destructive"
      default:
        return "outline"
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="text-center text-muted-foreground">Loading transaction...</div>
          </main>
        </div>
      </div>
    )
  }

  if (error || !tx) {
    return (
      <div className="flex h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Transaction Not Found</h1>
              <p className="text-muted-foreground">{error || "The requested transaction could not be found."}</p>
              <Link href="/transactions">
                <Button className="mt-4">Back to Transactions</Button>
              </Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  const isInflow = tx.type === "Deposit" || tx.type === "Loan Disbursement"

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-4">
              <Link href="/transactions">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    <h1 className="text-3xl font-bold">Transaction #{tx.transaction_number || tx.id}</h1>
                  </div>
                  <Badge variant={statusVariant(tx.status)}>{tx.status}</Badge>
                </div>
                <p className="text-muted-foreground">Read-only view with full details</p>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Type & Amount</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm mb-1">{tx.type}</div>
                  <div className={`text-2xl font-bold ${isInflow ? "text-green-600" : "text-red-600"}`}>
                    {isInflow ? "+" : "-"}
                    {formatCurrency(Number(tx.amount || 0))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Mode</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  <div className="text-xl font-bold">{tx.mode}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">When</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <div className="text-xl font-bold">{formatDateTime(tx.transaction_date)}</div>
                </CardContent>
              </Card>
            </div>

            {/* Parties */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-4 w-4" /> Client
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Name</span>
                    <span className="font-medium">{tx.client_name || "-"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Client ID</span>
                    <span className="font-mono text-xs">{tx.client_id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Account</span>
                    <span className="font-medium">{tx.account_number || "-"}</span>
                  </div>
                  {tx.loan_application_id && (
                    <div className="flex items-center justify-between">
                      <span>Loan</span>
                      <span className="font-medium">{tx.loan_application_id}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hash className="h-4 w-4" /> References
                  </CardTitle>
                  <CardDescription>Identifiers and processing info</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Transaction #</span>
                    <span className="font-mono text-xs">{tx.transaction_number || "-"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Reference</span>
                    <span className="font-mono text-xs">{tx.reference_number || "-"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Processed By</span>
                    <span className="font-medium">{tx.processed_by_name || "-"}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Amounts Table */}
            <Card>
              <CardHeader>
                <CardTitle>Balances</CardTitle>
                <CardDescription>Before and after this transaction</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Balance Before</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Balance After</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">{formatCurrency(Number(tx.balance_before || 0))}</TableCell>
                      <TableCell className={isInflow ? "text-green-600" : "text-red-600"}>
                        {isInflow ? "+" : "-"}
                        {formatCurrency(Number(tx.amount || 0))}
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(Number(tx.balance_after || 0))}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Description & Status */}
            <Card>
              <CardHeader>
                <CardTitle>Notes & Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <div className="text-muted-foreground mb-1">Description</div>
                  <div className="font-medium">{tx.description || "—"}</div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {tx.status === "Completed" ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  )}
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">{formatDateTime(tx.created_at)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
