"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockSavingsAccounts, mockMembers } from "@/lib/mock-data"
import {
  ArrowLeft,
  Search,
  User,
  DollarSign,
  CreditCard,
  Smartphone,
  CheckCircle,
  Printer,
  Plus,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"

type TransactionStep = "member-search" | "account-selection" | "transaction-details" | "confirmation"

interface SelectedMember {
  id: string
  fullName: string
  memberNumber: string
  kycStatus: string
}

interface MemberAccount {
  id: string
  type: "Savings" | "Shares"
  accountNumber?: string
  balance: number
  accountType?: string
}

interface TransactionData {
  member: SelectedMember | null
  account: MemberAccount | null
  transactionType: "Deposit" | "Withdrawal" | ""
  amount: string
  paymentMode: "Cash" | "Mobile Money" | "Bank" | ""
  notes: string
}

export default function NewTransactionPage() {
  const router = useRouter()

  const [currentStep, setCurrentStep] = useState<TransactionStep>("member-search")
  const [searchQuery, setSearchQuery] = useState("")
  const [transactionData, setTransactionData] = useState<TransactionData>({
    member: null,
    account: null,
    transactionType: "",
    amount: "",
    paymentMode: "Cash",
    notes: "",
  })

  const searchMembers = () => {
    if (!searchQuery.trim()) return []

    return mockMembers
      .filter(
        (member) =>
          member.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.memberNumber.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      .slice(0, 5) // Limit to 5 results for better UX
  }

  const getMemberAccounts = (memberId: string): MemberAccount[] => {
    const accounts: MemberAccount[] = []

    // Add savings accounts
    const savingsAccounts = mockSavingsAccounts.filter((account) => account.memberId === memberId)
    savingsAccounts.forEach((account) => {
      accounts.push({
        id: account.id,
        type: "Savings",
        accountNumber: account.accountNumber,
        balance: account.availableBalance,
        accountType: account.accountType,
      })
    })

    // Add shares account
    const member = mockMembers.find((m) => m.id === memberId)
    if (member && member.numberOfShares > 0) {
      accounts.push({
        id: `${memberId}-shares`,
        type: "Shares",
        balance: member.totalShareValue,
      })
    }

    return accounts
  }

  const selectMember = (member: any) => {
    setTransactionData((prev) => ({
      ...prev,
      member: {
        id: member.id,
        fullName: member.fullName,
        memberNumber: member.memberNumber,
        kycStatus: member.kycStatus,
      },
    }))
    setCurrentStep("account-selection")
  }

  const selectAccountAndTransaction = (account: MemberAccount, transactionType: "Deposit" | "Withdrawal") => {
    setTransactionData((prev) => ({
      ...prev,
      account,
      transactionType,
    }))
    setCurrentStep("transaction-details")
  }

  const completeTransaction = () => {
    console.log("Processing transaction:", transactionData)
    setCurrentStep("confirmation")
  }

  const startNewTransaction = () => {
    setTransactionData({
      member: null,
      account: null,
      transactionType: "",
      amount: "",
      paymentMode: "Cash",
      notes: "",
    })
    setSearchQuery("")
    setCurrentStep("member-search")
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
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
              <Link href="/transactions">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-balance">New Transaction</h1>
                <p className="text-muted-foreground text-pretty">Process a new transaction for a SACCO member.</p>
              </div>
            </div>

            {/* Wizard Step Indicator */}
            <div className="flex items-center justify-center space-x-4 py-6">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === "member-search"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  1
                </div>
                <span
                  className={`text-sm font-medium ${
                    currentStep === "member-search" ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Find Member
                </span>
              </div>

              <ArrowRight className="h-4 w-4 text-muted-foreground" />

              <div className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === "account-selection"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  2
                </div>
                <span
                  className={`text-sm font-medium ${
                    currentStep === "account-selection" ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Select Account
                </span>
              </div>

              <ArrowRight className="h-4 w-4 text-muted-foreground" />

              <div className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === "transaction-details"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  3
                </div>
                <span
                  className={`text-sm font-medium ${
                    currentStep === "transaction-details" ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Transaction Details
                </span>
              </div>

              <ArrowRight className="h-4 w-4 text-muted-foreground" />

              <div className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === "confirmation"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  4
                </div>
                <span
                  className={`text-sm font-medium ${
                    currentStep === "confirmation" ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Confirm
                </span>
              </div>
            </div>

            {/* Card-based Layout */}
            <div className="bg-card border border-border rounded-lg p-6">
              {/* Step 1: Member Search */}
              {currentStep === "member-search" && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <Search className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-semibold">Find Member</h2>
                      <p className="text-sm text-muted-foreground">
                        Search for the member who wants to make a transaction
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="member-search" className="text-sm font-medium">
                        Search by name, member number, or phone
                      </Label>
                      <div className="relative mt-2">
                        <Input
                          id="member-search"
                          placeholder="Enter member name, number, or phone..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="h-12 text-base border-border focus:border-primary"
                          autoFocus
                        />
                      </div>
                    </div>

                    {searchQuery && (
                      <div className="space-y-2">
                        {searchMembers().map((member) => (
                          <div
                            key={member.id}
                            className="p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => selectMember(member)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">{member.fullName}</div>
                                <div className="text-sm text-muted-foreground">ID: {member.memberNumber}</div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {member.kycStatus === "Verified" && (
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                    Verified
                                  </span>
                                )}
                                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                              </div>
                            </div>
                          </div>
                        ))}

                        {searchMembers().length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            No members found matching "{searchQuery}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Account Selection */}
              {currentStep === "account-selection" && transactionData.member && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <User className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-semibold">{transactionData.member.fullName}</h2>
                      <p className="text-sm text-muted-foreground">Member ID: {transactionData.member.memberNumber}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-base font-medium">Select Account & Transaction Type</h3>

                    {getMemberAccounts(transactionData.member.id).map((account) => (
                      <div key={account.id} className="border border-border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="font-medium">
                              {account.type} Account
                              {account.accountNumber && ` - ${account.accountNumber}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {account.accountType && `${account.accountType} • `}
                              Balance: {formatCurrency(account.balance)}
                            </div>
                          </div>
                        </div>

                        <div className="flex space-x-3">
                          <Button
                            onClick={() => selectAccountAndTransaction(account, "Deposit")}
                            className="flex-1"
                            variant="outline"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Deposit
                          </Button>
                          <Button
                            onClick={() => selectAccountAndTransaction(account, "Withdrawal")}
                            className="flex-1"
                            variant="outline"
                          >
                            <DollarSign className="h-4 w-4 mr-2" />
                            Withdraw
                          </Button>
                        </div>
                      </div>
                    ))}

                    {getMemberAccounts(transactionData.member.id).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        No active accounts found for this member
                      </div>
                    )}
                  </div>

                  <div className="flex justify-start">
                    <Button variant="ghost" onClick={() => setCurrentStep("member-search")}>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Search
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 3: Transaction Details */}
              {currentStep === "transaction-details" && transactionData.member && transactionData.account && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-semibold">Transaction Details</h2>
                      <p className="text-sm text-muted-foreground">Enter the transaction amount and details</p>
                    </div>
                  </div>

                  <div className="bg-muted/50 border border-border rounded-lg p-4 mb-6">
                    <h3 className="font-medium mb-2">Transaction Summary</h3>
                    <div className="text-sm space-y-1">
                      <div>
                        <strong>Member:</strong> {transactionData.member.fullName}
                      </div>
                      <div>
                        <strong>Account:</strong> {transactionData.account.type}
                        {transactionData.account.accountNumber && ` - ${transactionData.account.accountNumber}`}
                      </div>
                      <div>
                        <strong>Action:</strong> {transactionData.transactionType}
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      completeTransaction()
                    }}
                    className="space-y-6"
                  >
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="amount">Amount (UGX) *</Label>
                        <Input
                          id="amount"
                          type="number"
                          value={transactionData.amount}
                          onChange={(e) => setTransactionData((prev) => ({ ...prev, amount: e.target.value }))}
                          placeholder="Enter amount"
                          className="h-12 text-lg border-border focus:border-primary"
                          required
                          autoFocus
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="paymentMode">Payment Mode *</Label>
                        <Select
                          value={transactionData.paymentMode}
                          onValueChange={(value: "Cash" | "Mobile Money" | "Bank") =>
                            setTransactionData((prev) => ({ ...prev, paymentMode: value }))
                          }
                        >
                          <SelectTrigger className="h-12 border-border focus:border-primary">
                            <SelectValue />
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
                            <SelectItem value="Bank">
                              <div className="flex items-center">
                                <CreditCard className="h-4 w-4 mr-2" />
                                Bank Transfer
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="notes">Notes (Optional)</Label>
                        <Textarea
                          id="notes"
                          value={transactionData.notes}
                          onChange={(e) => setTransactionData((prev) => ({ ...prev, notes: e.target.value }))}
                          placeholder="Add any relevant notes..."
                          className="border-border focus:border-primary"
                          rows={3}
                        />
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <Button type="button" variant="ghost" onClick={() => setCurrentStep("account-selection")}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                      </Button>
                      <Button type="submit" disabled={!transactionData.amount} className="min-w-[200px]">
                        {transactionData.transactionType}{" "}
                        {transactionData.amount && formatCurrency(Number.parseFloat(transactionData.amount))}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 4: Confirmation */}
              {currentStep === "confirmation" && transactionData.member && transactionData.account && (
                <div className="space-y-6">
                  <div className="text-center py-8">
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-semibold mb-2 text-green-600">Transaction Successful!</h2>
                    <p className="text-muted-foreground">The transaction has been processed successfully</p>
                  </div>

                  <div className="max-w-md mx-auto bg-muted/50 border border-border rounded-lg p-6 space-y-3">
                    <h3 className="font-medium mb-4">Transaction Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Member:</span>
                        <span className="font-medium">{transactionData.member.fullName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Account:</span>
                        <span className="font-medium">{transactionData.account.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <span className="font-medium">{transactionData.transactionType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Amount:</span>
                        <span className="font-medium">{formatCurrency(Number.parseFloat(transactionData.amount))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Mode:</span>
                        <span className="font-medium">{transactionData.paymentMode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>New Balance:</span>
                        <span className="font-medium">
                          {formatCurrency(
                            transactionData.transactionType === "Deposit"
                              ? transactionData.account.balance + Number.parseFloat(transactionData.amount)
                              : transactionData.account.balance - Number.parseFloat(transactionData.amount),
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center space-x-4">
                    <Button variant="outline">
                      <Printer className="h-4 w-4 mr-2" />
                      Print Receipt
                    </Button>
                    <Button onClick={startNewTransaction}>
                      <Plus className="h-4 w-4 mr-2" />
                      New Transaction
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
