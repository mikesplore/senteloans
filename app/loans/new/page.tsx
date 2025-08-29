"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockMembers } from "@/lib/mock-data"
import { ArrowLeft, User, CreditCard, DollarSign, FileText } from "lucide-react"
import Link from "next/link"

export default function NewLoanApplicationPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    memberId: "",
    loanProduct: "",
    principalAmount: "",
    tenure: "",
    purpose: "",
    collateral: "",
    guarantor1: "",
    guarantor2: "",
  })

  const loanProducts = [
    { name: "Personal Loan", rate: 15, maxTenure: 24, description: "For personal expenses and emergencies" },
    { name: "Agricultural Loan", rate: 12, maxTenure: 36, description: "For farming activities and equipment" },
    { name: "Business Loan", rate: 18, maxTenure: 18, description: "For business expansion and working capital" },
    { name: "Emergency Loan", rate: 20, maxTenure: 6, description: "Quick loans for urgent needs" },
    { name: "Education Loan", rate: 10, maxTenure: 48, description: "For school fees and educational expenses" },
  ]

  const selectedProduct = loanProducts.find((p) => p.name === formData.loanProduct)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("New loan application:", formData)
    router.push("/loans")
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const calculateMonthlyPayment = () => {
    if (!formData.principalAmount || !formData.tenure || !selectedProduct) return 0
    const principal = Number.parseFloat(formData.principalAmount)
    const rate = selectedProduct.rate / 100 / 12
    const tenure = Number.parseInt(formData.tenure)
    const monthlyPayment = (principal * rate * Math.pow(1 + rate, tenure)) / (Math.pow(1 + rate, tenure) - 1)
    return monthlyPayment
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
              <Link href="/loans">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-balance">New Loan Application</h1>
                <p className="text-muted-foreground text-pretty">Create a new loan application for a SACCO member.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Member Selection */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <User className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Member Information</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Select the member applying for the loan</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="memberId">Member *</Label>
                  <Select value={formData.memberId} onValueChange={(value) => handleInputChange("memberId", value)}>
                    <SelectTrigger className="border-border focus:border-primary">
                      <SelectValue placeholder="Select member" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.fullName} ({member.memberNumber}) - {member.phoneNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Loan Product */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Loan Product</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Choose the appropriate loan product</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="loanProduct">Loan Product *</Label>
                    <Select
                      value={formData.loanProduct}
                      onValueChange={(value) => handleInputChange("loanProduct", value)}
                    >
                      <SelectTrigger className="border-border focus:border-primary">
                        <SelectValue placeholder="Select loan product" />
                      </SelectTrigger>
                      <SelectContent>
                        {loanProducts.map((product) => (
                          <SelectItem key={product.name} value={product.name}>
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {product.rate}% interest • Max {product.maxTenure} months
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedProduct && (
                    <div className="p-4 bg-muted/50 border border-border rounded-lg">
                      <h4 className="font-medium mb-2">{selectedProduct.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{selectedProduct.description}</p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Interest Rate:</span> {selectedProduct.rate}%
                        </div>
                        <div>
                          <span className="font-medium">Max Tenure:</span> {selectedProduct.maxTenure} months
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Loan Details */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Loan Details</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Specify loan amount and repayment terms</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="principalAmount">Principal Amount (UGX) *</Label>
                    <Input
                      id="principalAmount"
                      type="number"
                      value={formData.principalAmount}
                      onChange={(e) => handleInputChange("principalAmount", e.target.value)}
                      placeholder="1000000"
                      className="border-border focus:border-primary"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tenure">Tenure (Months) *</Label>
                    <Input
                      id="tenure"
                      type="number"
                      value={formData.tenure}
                      onChange={(e) => handleInputChange("tenure", e.target.value)}
                      placeholder="12"
                      max={selectedProduct?.maxTenure}
                      className="border-border focus:border-primary"
                      required
                    />
                  </div>
                </div>

                {formData.principalAmount && formData.tenure && selectedProduct && (
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <h4 className="font-medium mb-2">Loan Summary</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Monthly Payment:</span>{" "}
                        {new Intl.NumberFormat("en-UG", {
                          style: "currency",
                          currency: "UGX",
                          minimumFractionDigits: 0,
                        }).format(calculateMonthlyPayment())}
                      </div>
                      <div>
                        <span className="font-medium">Total Interest:</span>{" "}
                        {new Intl.NumberFormat("en-UG", {
                          style: "currency",
                          currency: "UGX",
                          minimumFractionDigits: 0,
                        }).format(
                          calculateMonthlyPayment() * Number.parseInt(formData.tenure) -
                            Number.parseFloat(formData.principalAmount),
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Information */}
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold">Additional Information</h2>
                  </div>
                  <p className="text-sm text-muted-foreground">Purpose and security details</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="purpose">Loan Purpose *</Label>
                    <Textarea
                      id="purpose"
                      value={formData.purpose}
                      onChange={(e) => handleInputChange("purpose", e.target.value)}
                      placeholder="Describe the purpose of this loan..."
                      className="border-border focus:border-primary min-h-[100px]"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="collateral">Collateral/Security</Label>
                    <Textarea
                      id="collateral"
                      value={formData.collateral}
                      onChange={(e) => handleInputChange("collateral", e.target.value)}
                      placeholder="Describe any collateral or security offered..."
                      className="border-border focus:border-primary min-h-[100px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="guarantor1">Guarantor 1</Label>
                      <Select
                        value={formData.guarantor1}
                        onValueChange={(value) => handleInputChange("guarantor1", value)}
                      >
                        <SelectTrigger className="border-border focus:border-primary">
                          <SelectValue placeholder="Select guarantor" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockMembers
                            .filter((member) => member.id !== formData.memberId)
                            .map((member) => (
                              <SelectItem key={member.id} value={member.id}>
                                {member.fullName} ({member.memberNumber})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guarantor2">Guarantor 2</Label>
                      <Select
                        value={formData.guarantor2}
                        onValueChange={(value) => handleInputChange("guarantor2", value)}
                      >
                        <SelectTrigger className="border-border focus:border-primary">
                          <SelectValue placeholder="Select guarantor" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockMembers
                            .filter((member) => member.id !== formData.memberId && member.id !== formData.guarantor1)
                            .map((member) => (
                              <SelectItem key={member.id} value={member.id}>
                                {member.fullName} ({member.memberNumber})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Link href="/loans">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit">Submit Application</Button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}
