"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { mockMembers } from "@/lib/mock-data"
import { ArrowLeft, Search, CreditCard, DollarSign, FileText, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"

type Step = "search" | "product" | "details" | "confirmation"

export default function NewLoanApplicationPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<Step>("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMember, setSelectedMember] = useState<any>(null)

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

  const filteredMembers = mockMembers.filter(
    (member) =>
      member.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.memberNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.phoneNumber.includes(searchQuery),
  )

  const handleMemberSelect = (member: any) => {
    setSelectedMember(member)
    setFormData((prev) => ({ ...prev, memberId: member.id }))
    setCurrentStep("product")
  }

  const handleProductSelect = (productName: string) => {
    setFormData((prev) => ({ ...prev, loanProduct: productName }))
    setCurrentStep("details")
  }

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

  const canProceedToConfirmation = () => {
    return formData.principalAmount && formData.tenure && formData.purpose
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
                <p className="text-muted-foreground text-pretty">Process a new loan application for a SACCO member.</p>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center space-x-4 mb-8">
              <div
                className={`flex items-center space-x-2 ${currentStep === "search" ? "text-primary" : currentStep !== "search" ? "text-green-600" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === "search" ? "bg-primary text-white" : currentStep !== "search" ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"}`}
                >
                  {currentStep !== "search" ? <CheckCircle className="h-4 w-4" /> : "1"}
                </div>
                <span className="font-medium">Find Member</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div
                className={`flex items-center space-x-2 ${currentStep === "product" ? "text-primary" : ["details", "confirmation"].includes(currentStep) ? "text-green-600" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === "product" ? "bg-primary text-white" : ["details", "confirmation"].includes(currentStep) ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"}`}
                >
                  {["details", "confirmation"].includes(currentStep) ? <CheckCircle className="h-4 w-4" /> : "2"}
                </div>
                <span className="font-medium">Select Product</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div
                className={`flex items-center space-x-2 ${currentStep === "details" ? "text-primary" : currentStep === "confirmation" ? "text-green-600" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === "details" ? "bg-primary text-white" : currentStep === "confirmation" ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"}`}
                >
                  {currentStep === "confirmation" ? <CheckCircle className="h-4 w-4" /> : "3"}
                </div>
                <span className="font-medium">Loan Details</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div
                className={`flex items-center space-x-2 ${currentStep === "confirmation" ? "text-primary" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === "confirmation" ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}
                >
                  4
                </div>
                <span className="font-medium">Confirm</span>
              </div>
            </div>

            {/* Step 1: Member Search */}
            {currentStep === "search" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Search className="h-5 w-5" />
                    <span>Find Member</span>
                  </CardTitle>
                  <CardDescription>Search for the member who wants to apply for a loan</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="search">Search by name, member number, or phone</Label>
                    <Input
                      id="search"
                      type="text"
                      placeholder="Enter member name, number, or phone..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="text-lg p-4"
                      autoFocus
                    />
                  </div>

                  {searchQuery && (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {filteredMembers.length > 0 ? (
                        filteredMembers.map((member) => (
                          <Card
                            key={member.id}
                            className="cursor-pointer hover:bg-accent/50 transition-colors"
                            onClick={() => handleMemberSelect(member)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="font-semibold">{member.fullName}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {member.memberNumber} • {member.phoneNumber}
                                  </p>
                                  <p className="text-sm text-muted-foreground">{member.email}</p>
                                </div>
                                <Badge variant="secondary">{member.status}</Badge>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <p className="text-center text-muted-foreground py-8">No members found matching your search.</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 2: Product Selection */}
            {currentStep === "product" && selectedMember && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Selected Member</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{selectedMember.fullName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedMember.memberNumber} • {selectedMember.phoneNumber}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setCurrentStep("search")}>
                        Change Member
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <CreditCard className="h-5 w-5" />
                      <span>Select Loan Product</span>
                    </CardTitle>
                    <CardDescription>Choose the appropriate loan product for this application</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4">
                      {loanProducts.map((product) => (
                        <Card
                          key={product.name}
                          className="cursor-pointer hover:bg-accent/50 transition-colors"
                          onClick={() => handleProductSelect(product.name)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h3 className="font-semibold">{product.name}</h3>
                                <p className="text-sm text-muted-foreground mb-2">{product.description}</p>
                                <div className="flex space-x-4 text-sm">
                                  <span>
                                    <strong>Rate:</strong> {product.rate}%
                                  </span>
                                  <span>
                                    <strong>Max Tenure:</strong> {product.maxTenure} months
                                  </span>
                                </div>
                              </div>
                              <ArrowRight className="h-5 w-5 text-muted-foreground" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Step 3: Loan Details */}
            {currentStep === "details" && selectedMember && selectedProduct && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Member:</span> {selectedMember.fullName}
                      </div>
                      <div>
                        <span className="font-medium">Product:</span> {selectedProduct.name}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setCurrentStep("confirmation")
                  }}
                  className="space-y-6"
                >
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <DollarSign className="h-5 w-5" />
                        <span>Loan Amount & Terms</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="principalAmount">Principal Amount (UGX) *</Label>
                          <Input
                            id="principalAmount"
                            type="number"
                            value={formData.principalAmount}
                            onChange={(e) => handleInputChange("principalAmount", e.target.value)}
                            placeholder="1000000"
                            className="text-lg p-4"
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
                            max={selectedProduct.maxTenure}
                            className="text-lg p-4"
                            required
                          />
                        </div>
                      </div>

                      {formData.principalAmount && formData.tenure && (
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <h4 className="font-medium mb-2">Loan Calculation</h4>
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
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <FileText className="h-5 w-5" />
                        <span>Additional Details</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="purpose">Loan Purpose *</Label>
                        <Textarea
                          id="purpose"
                          value={formData.purpose}
                          onChange={(e) => handleInputChange("purpose", e.target.value)}
                          placeholder="Describe the purpose of this loan..."
                          className="min-h-[100px]"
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
                          className="min-h-[80px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="guarantor1">Guarantor 1</Label>
                          <Select
                            value={formData.guarantor1}
                            onValueChange={(value) => handleInputChange("guarantor1", value)}
                          >
                            <SelectTrigger>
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
                            <SelectTrigger>
                              <SelectValue placeholder="Select guarantor" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockMembers
                                .filter(
                                  (member) => member.id !== formData.memberId && member.id !== formData.guarantor1,
                                )
                                .map((member) => (
                                  <SelectItem key={member.id} value={member.id}>
                                    {member.fullName} ({member.memberNumber})
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setCurrentStep("product")}>
                      Back to Products
                    </Button>
                    <Button type="submit" disabled={!canProceedToConfirmation()}>
                      Review Application
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 4: Confirmation */}
            {currentStep === "confirmation" && selectedMember && selectedProduct && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>Review Loan Application</span>
                    </CardTitle>
                    <CardDescription>Please review all details before submitting the application</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-sm text-muted-foreground">MEMBER DETAILS</h4>
                          <p className="font-semibold">{selectedMember.fullName}</p>
                          <p className="text-sm text-muted-foreground">{selectedMember.memberNumber}</p>
                          <p className="text-sm text-muted-foreground">{selectedMember.phoneNumber}</p>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-muted-foreground">LOAN PRODUCT</h4>
                          <p className="font-semibold">{selectedProduct.name}</p>
                          <p className="text-sm text-muted-foreground">{selectedProduct.rate}% interest rate</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-sm text-muted-foreground">LOAN AMOUNT</h4>
                          <p className="font-semibold text-lg">
                            {new Intl.NumberFormat("en-UG", {
                              style: "currency",
                              currency: "UGX",
                              minimumFractionDigits: 0,
                            }).format(Number.parseFloat(formData.principalAmount))}
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-muted-foreground">REPAYMENT</h4>
                          <p className="font-semibold">
                            {new Intl.NumberFormat("en-UG", {
                              style: "currency",
                              currency: "UGX",
                              minimumFractionDigits: 0,
                            }).format(calculateMonthlyPayment())}{" "}
                            / month
                          </p>
                          <p className="text-sm text-muted-foreground">for {formData.tenure} months</p>
                        </div>
                      </div>
                    </div>

                    {formData.purpose && (
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">LOAN PURPOSE</h4>
                        <p className="text-sm">{formData.purpose}</p>
                      </div>
                    )}

                    <div className="flex justify-between pt-6 border-t">
                      <Button type="button" variant="outline" onClick={() => setCurrentStep("details")}>
                        Edit Details
                      </Button>
                      <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                        Submit Application
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
