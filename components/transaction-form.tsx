"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { mockSavingsAccounts } from "@/lib/mock-data"
import { ArrowUpDown, DollarSign, CreditCard, Smartphone } from "lucide-react"

interface TransactionFormProps {
  onClose: () => void
}

export function TransactionForm({ onClose }: TransactionFormProps) {
  const [formData, setFormData] = useState({
    accountId: "",
    transactionType: "",
    amount: "",
    mode: "",
    description: "",
    reference: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Here you would typically send the data to your backend
    console.log("New transaction:", formData)
    onClose()
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const selectedAccount = mockSavingsAccounts.find((account) => account.id === formData.accountId)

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
      case "Bank Transfer":
        return <CreditCard className="h-4 w-4" />
      default:
        return <DollarSign className="h-4 w-4" />
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Account Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ArrowUpDown className="h-5 w-5 mr-2" />
            Transaction Details
          </CardTitle>
          <CardDescription>Select account and transaction type</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="accountId">Savings Account *</Label>
            <Select value={formData.accountId} onValueChange={(value) => handleInputChange("accountId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select savings account" />
              </SelectTrigger>
              <SelectContent>
                {mockSavingsAccounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <div>
                      <div className="font-medium">
                        {account.memberName} - {account.accountNumber}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {account.accountType} • Balance: {formatCurrency(account.availableBalance)}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedAccount && (
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">Account Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Account Type:</span> {selectedAccount.accountType}
                </div>
                <div>
                  <span className="font-medium">Status:</span> {selectedAccount.status}
                </div>
                <div>
                  <span className="font-medium">Available Balance:</span>{" "}
                  {formatCurrency(selectedAccount.availableBalance)}
                </div>
                <div>
                  <span className="font-medium">Total Balance:</span> {formatCurrency(selectedAccount.totalBalance)}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="transactionType">Transaction Type *</Label>
              <Select
                value={formData.transactionType}
                onValueChange={(value) => handleInputChange("transactionType", value)}
              >
                <SelectTrigger>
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
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription>How is this transaction being processed?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mode">Payment Mode *</Label>
            <Select value={formData.mode} onValueChange={(value) => handleInputChange("mode", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Cash
                  </div>
                </SelectItem>
                <SelectItem value="Mobile Money">
                  <div className="flex items-center">
                    <Smartphone className="h-4 w-4 mr-2" />
                    Mobile Money
                  </div>
                </SelectItem>
                <SelectItem value="Bank Transfer">
                  <div className="flex items-center">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Bank Transfer
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.mode && formData.mode !== "Cash" && (
            <div className="space-y-2">
              <Label htmlFor="reference">Reference Number</Label>
              <Input
                id="reference"
                value={formData.reference}
                onChange={(e) => handleInputChange("reference", e.target.value)}
                placeholder={
                  formData.mode === "Mobile Money" ? "Mobile Money transaction ID" : "Bank transfer reference"
                }
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
          <CardDescription>Transaction notes and description</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Enter transaction description or notes..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Transaction Summary */}
      {formData.accountId && formData.transactionType && formData.amount && (
        <Card>
          <CardHeader>
            <CardTitle>Transaction Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Account:</span>
                <span className="font-medium">{selectedAccount?.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Member:</span>
                <span className="font-medium">{selectedAccount?.memberName}</span>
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
                <span>Payment Mode:</span>
                <span className="font-medium flex items-center">
                  {getModeIcon(formData.mode)}
                  <span className="ml-2">{formData.mode}</span>
                </span>
              </div>
              {selectedAccount && (
                <div className="flex justify-between pt-2 border-t">
                  <span>New Balance:</span>
                  <span className="font-medium">
                    {formatCurrency(
                      formData.transactionType === "Deposit"
                        ? selectedAccount.availableBalance + (Number.parseFloat(formData.amount) || 0)
                        : selectedAccount.availableBalance - (Number.parseFloat(formData.amount) || 0),
                    )}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Process Transaction</Button>
      </div>
    </form>
  )
}
