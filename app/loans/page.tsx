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
import { Progress } from "@/components/ui/progress"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockLoans, type Loan } from "@/lib/mock-data"
import { Search, Plus, Eye, CheckCircle, XCircle, Clock, AlertTriangle, DollarSign } from "lucide-react"
import { LoanApplicationForm } from "@/components/loan-application-form"
import { LoanDetailsDialog } from "@/components/loan-details-dialog"

export default function LoansPage() {
  const [loans] = useState<Loan[]>(mockLoans)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [productFilter, setProductFilter] = useState<string>("all")
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [showApplication, setShowApplication] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  const filteredLoans = loans.filter((loan) => {
    const matchesSearch =
      loan.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.applicationId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.loanProduct.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || loan.status === statusFilter
    const matchesProduct = productFilter === "all" || loan.loanProduct === productFilter

    return matchesSearch && matchesStatus && matchesProduct
  })

  const handleViewLoan = (loan: Loan) => {
    setSelectedLoan(loan)
    setShowDetails(true)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "Disbursed":
        return <DollarSign className="h-4 w-4 text-blue-600" />
      case "Rejected":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "Defaulted":
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "Approved":
      case "Disbursed":
        return "default"
      case "Rejected":
      case "Defaulted":
        return "destructive"
      case "Closed":
        return "secondary"
      default:
        return "outline"
    }
  }

  // Calculate statistics
  const totalLoans = loans.length
  const activeLoans = loans.filter((l) => l.status === "Disbursed").length
  const pendingLoans = loans.filter((l) => l.status === "Applied").length
  const defaultedLoans = loans.filter((l) => l.status === "Defaulted").length
  const totalPortfolio = loans.reduce((sum, loan) => sum + loan.principalAmount, 0)
  const outstandingAmount = loans.reduce((sum, loan) => sum + loan.outstandingBalance, 0)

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
                <h2 className="text-3xl font-bold text-balance">Loan Management</h2>
                <p className="text-muted-foreground text-pretty">
                  Manage loan applications, approvals, disbursements, and repayments.
                </p>
              </div>
              <Dialog open={showApplication} onOpenChange={setShowApplication}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Loan Application
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>New Loan Application</DialogTitle>
                    <DialogDescription>Create a new loan application for a SACCO member.</DialogDescription>
                  </DialogHeader>
                  <LoanApplicationForm onClose={() => setShowApplication(false)} />
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Loans</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalLoans}</div>
                  <p className="text-xs text-muted-foreground">{pendingLoans} pending approval</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activeLoans}</div>
                  <p className="text-xs text-muted-foreground">{defaultedLoans} defaulted</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Portfolio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalPortfolio).replace("UGX", "UGX ")}</div>
                  <p className="text-xs text-muted-foreground">Principal amount</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(outstandingAmount).replace("UGX", "UGX ")}</div>
                  <Progress value={(outstandingAmount / totalPortfolio) * 100} className="mt-2" />
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Search & Filter Loans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search by member name, application ID, or loan product..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Applied">Applied</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Disbursed">Disbursed</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                      <SelectItem value="Defaulted">Defaulted</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={productFilter} onValueChange={setProductFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                      <SelectValue placeholder="Product" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Products</SelectItem>
                      <SelectItem value="Personal Loan">Personal Loan</SelectItem>
                      <SelectItem value="Agricultural Loan">Agricultural Loan</SelectItem>
                      <SelectItem value="Emergency Loan">Emergency Loan</SelectItem>
                      <SelectItem value="Business Loan">Business Loan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Loans Table */}
            <Card>
              <CardHeader>
                <CardTitle>Loans ({filteredLoans.length})</CardTitle>
                <CardDescription>Complete list of loan applications and their current status.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Application</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Loan Product</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Outstanding</TableHead>
                      <TableHead>Next Payment</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLoans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{loan.applicationId}</div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(loan.applicationDate).toLocaleDateString()}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{loan.memberName}</div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{loan.loanProduct}</div>
                            <div className="text-sm text-muted-foreground">
                              {loan.interestRate}% • {loan.tenure} months
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{formatCurrency(loan.principalAmount)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(loan.status)}
                            <Badge variant={getStatusVariant(loan.status)}>{loan.status}</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{formatCurrency(loan.outstandingBalance)}</div>
                          {loan.overdueDays > 0 && (
                            <div className="text-sm text-red-600">{loan.overdueDays} days overdue</div>
                          )}
                        </TableCell>
                        <TableCell>
                          {loan.nextPaymentDate ? (
                            <div className="text-sm">{new Date(loan.nextPaymentDate).toLocaleDateString()}</div>
                          ) : (
                            <span className="text-sm text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => handleViewLoan(loan)}>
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

      {/* Loan Details Dialog */}
      {selectedLoan && <LoanDetailsDialog loan={selectedLoan} open={showDetails} onOpenChange={setShowDetails} />}
    </div>
  )
}
