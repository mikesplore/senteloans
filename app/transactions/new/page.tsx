"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockSavingsAccounts, mockMembers, mockLoans } from "@/lib/mock-data"
import { ArrowLeft, ArrowUpDown, DollarSign, CreditCard, Smartphone, FileText, Calendar, User } from "lucide-react"
import Link from "next/link"

export default function NewTransactionPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    accountType: "",
    accountId: "",
    transactionType: "",
    amount: "",
    transactionDate: "",
    depositorName: "",
    paymentMode: "",
    description: "",
    reference: "",
  })

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0]
    setFormData((prev) => ({ ...prev, transactionDate: today }))
  }, [])

  useEffect(() => {
    if (formData.accountId) {
      const selectedAccount = getSelectedAccount()
      if (selectedAccount) {
        setFormData((prev) => ({
          ...prev,
          depositorName: selectedAccount.memberName || selectedAccount.name || "",
        }))
      }
    }
  }, [formData.accountId, formData.accountType])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("New transaction:", formData)
    router.push("/savings")
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getAccountOptions = () => {
    switch (formData.accountType) {
      case "Savings":
        return mockSavingsAccounts.map((account) => ({
          id: account.id,
          name: `${account.memberName} - ${account.accountNumber}`,
          memberName: account.memberName,
          details: `${account.accountType} • Balance: ${formatCurrency(account.availableBalance)}`,
        }))
      case "Loan":
        return mockLoans.map((loan) => ({
          id: loan.id,
          name: `${loan.memberName} - ${loan.loanId}`,
          memberName: loan.memberName,
          details: `${loan.loanType} • Outstanding: ${formatCurrency(loan.outstandingBalance)}`,
        }))
      case "Shares":
        return mockMembers.map((member) => ({
          id: member.id,
          name: `${member.fullName} - Shares`,
          memberName: member.fullName,
          details: `${member.numberOfShares} shares • Value: ${formatCurrency(member.totalShareValue)}`,
        }))
      case "Income":
      case "Expenses":
        return mockMembers.map((member) => ({
          id: member.id,
          name: `${member.fullName} - ${formData.accountType}`,
          memberName: member.fullName,
          details: `Member ID: ${member.memberNumber}`,
        }))
      default:
        return []
    }
  }

  const getSelectedAccount = () => {
    const accounts = getAccountOptions()
    return accounts.find((account) => account.id === formData.accountId)
  }

  const selectedAccount = getSelectedAccount()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "Mobile Money":
        return <Smartphone className="h-4 w-4" />
      case "Bank":
        return <CreditCard className="h-4 w-4" />
      default:
        return <DollarSign className="h-4 w-4" />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-4">
              <Link href="/savings">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-balance">Process Transaction</h1>
                <p className="text-muted-foreground text-pretty">Record a new deposit or withdrawal transaction.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Transaction Details */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <ArrowUpDown className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Transaction Details</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Select account type and transaction details</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="accountType">Account Type *</Label>
                    <Select
                      value={formData.accountType}
                      onValueChange={(value) => {
                        handleInputChange("accountType", value)
                        handleInputChange("accountId", "") // Reset account selection when type changes
                      }}
                    >
                      <SelectTrigger className="border-border focus:border-primary">
                        <SelectValue placeholder="Select account type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Savings">Savings</SelectItem>
                        <SelectItem value="Loan">Loan</SelectItem>
                        <SelectItem value="Shares">Shares</SelectItem>
                        <SelectItem value="Income">Income</SelectItem>
                        <SelectItem value="Expenses">Expenses</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accountId">Account *</Label>
                    <Select
                      value={formData.accountId}
                      onValueChange={(value) => handleInputChange("accountId", value)}
                      disabled={!formData.accountType}
                    >
                      <SelectTrigger className="border-border focus:border-primary">
                        <SelectValue
                          placeholder={
                            formData.accountType
                              ? `Select ${formData.accountType.toLowerCase()} account`
                              : "Select account type first"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {getAccountOptions().map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            <div>
                              <div className="font-medium">{account.name}</div>
                              <div className="text-sm text-muted-foreground">{account.details}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedAccount && (
                    <div className="p-4 bg-muted/50 border border-border rounded-lg">
                      <h4 className="font-medium mb-2">Account Information</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Account Type:</span> {formData.accountType}
                        </div>
                        <div>
                          <span className="font-medium">Account Holder:</span> {selectedAccount.memberName}
                        </div>
                        <div className="col-span-2">
                          <span className="font-medium">Details:</span> {selectedAccount.details}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="transactionType">Transaction Type *</Label>
                      <Select
                        value={formData.transactionType}
                        onValueChange={(value) => handleInputChange("transactionType", value)}
                      >
                        <SelectTrigger className="border-border focus:border-primary">
                          <SelectValue placeholder="Select transaction type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Deposit">Deposit</SelectItem>
                          <SelectItem value="Withdrawal">Withdrawal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount (UGX) *</Label>
                      <Input
                        id="amount"
                        type="number"
                        value={formData.amount}
                        onChange={(e) => handleInputChange("amount", e.target.value)}
                        placeholder="100000"
                        className="border-border focus:border-primary"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="transactionDate">Transaction Date *</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="transactionDate"
                          type="date"
                          value={formData.transactionDate}
                          onChange={(e) => handleInputChange("transactionDate", e.target.value)}
                          className="border-border focus:border-primary pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="depositorName">Depositor's Name *</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="depositorName"
                          value={formData.depositorName}
                          onChange={(e) => handleInputChange("depositorName", e.target.value)}
                          placeholder="Enter depositor's name"
                          className="border-border focus:border-primary pl-10"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Payment Method</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">How is this transaction being processed?</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="paymentMode">Payment Mode *</Label>
                    <Select
                      value={formData.paymentMode}
                      onValueChange={(value) => handleInputChange("paymentMode", value)}
                    >
                      <SelectTrigger className="border-border focus:border-primary">
                        <SelectValue placeholder="Select payment mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">
                          <div className="flex items-center">
                            <DollarSign className="h-4 w-4 mr-2" />
                            Cash
                          </div>
                        </SelectItem>
                        <SelectItem value="Bank">
                          <div className="flex items-center">
                            <CreditCard className="h-4 w-4 mr-2" />
                            Bank
                          </div>
                        </SelectItem>
                        <SelectItem value="Mobile Money">
                          <div className="flex items-center">
                            <Smartphone className="h-4 w-4 mr-2" />
                            Mobile Money
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.paymentMode && formData.paymentMode !== "Cash" && (
                    <div className="space-y-2">
                      <Label htmlFor="reference">Reference Number</Label>
                      <Input
                        id="reference"
                        value={formData.reference}
                        onChange={(e) => handleInputChange("reference", e.target.value)}
                        placeholder={
                          formData.paymentMode === "Mobile Money"
                            ? "Mobile Money transaction ID"
                            : "Bank transfer reference"
                        }
                        className="border-border focus:border-primary"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Additional Information</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Transaction notes and description</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Enter transaction description or notes..."
                    className="border-border focus:border-primary min-h-[100px]"
                  />
                </div>
              </div>

              {/* Transaction Summary */}
              {formData.accountId && formData.transactionType && formData.amount && (
                <div className="space-y-6">
                  <div className="border-b pb-4">
                    <h2 className="text-xl font-semibold">Transaction Summary</h2>
                  </div>

                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Account Type:</span>
                        <span className="font-medium">{formData.accountType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Account:</span>
                        <span className="font-medium">{selectedAccount?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transaction Type:</span>
                        <span className="font-medium">{formData.transactionType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Amount:</span>
                        <span className="font-medium">{formatCurrency(Number.parseFloat(formData.amount) || 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transaction Date:</span>
                        <span className="font-medium">{formData.transactionDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Depositor:</span>
                        <span className="font-medium">{formData.depositorName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Payment Mode:</span>
                        <span className="font-medium flex items-center">
                          {getModeIcon(formData.paymentMode)}
                          <span className="ml-2">{formData.paymentMode}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Link href="/savings">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit">Process Transaction</Button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}
