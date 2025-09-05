"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, CheckCircle, Calculator } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getSession } from "@/lib/session"

const loanProducts = {
  sacco: [
    {
      id: "personal",
      name: "Personal Loan",
      description: "Quick personal loans for immediate needs",
      interestRate: 15,
      maxAmount: 5000000,
      minAmount: 100000,
      maxTenure: 24,
      minTenure: 3,
      requirements: ["Active membership for 6+ months", "Regular savings history", "Valid ID"],
      processingTime: "2-3 business days",
    },
    {
      id: "business",
      name: "Business Development Loan",
      description: "Grow your business with our flexible business loans",
      interestRate: 12,
      maxAmount: 10000000,
      minAmount: 500000,
      maxTenure: 36,
      minTenure: 6,
      requirements: ["Business registration", "6 months bank statements", "Business plan"],
      processingTime: "5-7 business days",
    },
    {
      id: "emergency",
      name: "Emergency Loan",
      description: "Fast emergency loans for urgent situations",
      interestRate: 18,
      maxAmount: 2000000,
      minAmount: 50000,
      maxTenure: 12,
      minTenure: 1,
      requirements: ["Active membership", "Valid ID", "Emergency documentation"],
      processingTime: "Same day",
    },
  ],
  "money-lender": [
    {
      id: "salary",
      name: "Salary Advance",
      description: "Get advance on your salary with minimal paperwork",
      interestRate: 20,
      maxAmount: 3000000,
      minAmount: 100000,
      maxTenure: 6,
      minTenure: 1,
      requirements: ["Employment letter", "3 months payslips", "Valid ID"],
      processingTime: "Same day",
    },
    {
      id: "logbook",
      name: "Car Logbook Loan",
      description: "Use your car as collateral for instant cash",
      interestRate: 15,
      maxAmount: 15000000,
      minAmount: 1000000,
      maxTenure: 24,
      minTenure: 3,
      requirements: ["Car logbook", "Valid driving license", "Insurance certificate"],
      processingTime: "2 hours",
    },
    {
      id: "asset",
      name: "Asset-Backed Loan",
      description: "Secure loans against your valuable assets",
      interestRate: 18,
      maxAmount: 20000000,
      minAmount: 500000,
      maxTenure: 36,
      minTenure: 6,
      requirements: ["Asset valuation", "Ownership documents", "Valid ID"],
      processingTime: "1-2 business days",
    },
  ],
  mfi: [
    {
      id: "micro-business",
      name: "Micro Business Loan",
      description: "Small loans for micro-enterprises and small businesses",
      interestRate: 14,
      maxAmount: 3000000,
      minAmount: 50000,
      maxTenure: 18,
      minTenure: 3,
      requirements: ["Business registration", "Group guarantee", "Valid ID"],
      processingTime: "3-5 business days",
    },
    {
      id: "group",
      name: "Group Loan",
      description: "Loans for registered groups and cooperatives",
      interestRate: 12,
      maxAmount: 5000000,
      minAmount: 200000,
      maxTenure: 24,
      minTenure: 6,
      requirements: ["Group registration", "Meeting minutes", "Group guarantee"],
      processingTime: "1 week",
    },
  ],
}

export default function ApplyLoanPage() {
  const [session, setSession] = useState(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loanAmount, setLoanAmount] = useState("")
  const [tenure, setTenure] = useState("")
  const [purpose, setPurpose] = useState("")
  const [monthlyIncome, setMonthlyIncome] = useState("")
  const [guarantor1, setGuarantor1] = useState({ name: "", phone: "", relationship: "" })
  const [guarantor2, setGuarantor2] = useState({ name: "", phone: "", relationship: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const sessionData = getSession()
    if (!sessionData) {
      router.push("/client-login")
      return
    }
    setSession(sessionData)
  }, [router])

  if (!session) {
    return null
  }

  const institution = session.institution
  const institutionType = institution?.type || "sacco"
  const availableProducts = loanProducts[institutionType] || []

  const calculateLoanDetails = () => {
    if (!selectedProduct || !loanAmount || !tenure) return null

    const principal = Number.parseFloat(loanAmount)
    const rate = selectedProduct.interestRate / 100 / 12 // Monthly rate
    const months = Number.parseInt(tenure)

    const monthlyPayment = (principal * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1)
    const totalPayment = monthlyPayment * months
    const totalInterest = totalPayment - principal

    return {
      monthlyPayment: Math.round(monthlyPayment),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
    }
  }

  const handleProductSelect = (product) => {
    setSelectedProduct(product)
    setCurrentStep(2)
  }

  const handleSubmitApplication = async () => {
    setIsSubmitting(true)

    // Mock application submission
    const applicationData = {
      productId: selectedProduct.id,
      amount: Number.parseFloat(loanAmount),
      tenure: Number.parseInt(tenure),
      purpose,
      monthlyIncome: Number.parseFloat(monthlyIncome),
      guarantors: [guarantor1, guarantor2].filter((g) => g.name),
      submittedAt: new Date().toISOString(),
      status: "Submitted",
    }

    // Simulate API call
    setTimeout(() => {
      console.log("Loan application submitted:", applicationData)
      setIsSubmitting(false)
      setCurrentStep(4) // Success step
    }, 2000)
  }

  const loanDetails = calculateLoanDetails()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center space-x-3">
          <Link href="/client-portal">
            <Button size="sm" variant="ghost" className="text-primary-foreground">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-semibold">Apply for Loan</h1>
            <p className="text-sm opacity-90">Quick and secure loan application</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Progress Indicator */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Step {currentStep} of 4</span>
              <span className="text-sm text-muted-foreground">{Math.round((currentStep / 4) * 100)}% Complete</span>
            </div>
            <Progress value={(currentStep / 4) * 100} className="h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>Select Product</span>
              <span>Loan Details</span>
              <span>Review</span>
              <span>Submit</span>
            </div>
          </CardContent>
        </Card>

        {/* Step 1: Product Selection */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Choose Loan Product</h2>
            <p className="text-muted-foreground">Select the loan product that best fits your needs</p>

            {availableProducts.map((product) => (
              <Card
                key={product.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleProductSelect(product)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <Badge variant="outline">{product.interestRate}% interest</Badge>
                  </div>
                  <CardDescription>{product.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Amount Range</p>
                      <p className="font-medium">
                        UGX {(product.minAmount / 1000).toFixed(0)}K - {(product.maxAmount / 1000000).toFixed(1)}M
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Tenure</p>
                      <p className="font-medium">
                        {product.minTenure} - {product.maxTenure} months
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Processing Time</p>
                    <p className="font-medium text-sm">{product.processingTime}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Requirements</p>
                    <ul className="text-sm space-y-1">
                      {product.requirements.map((req, index) => (
                        <li key={index} className="flex items-center space-x-2">
                          <CheckCircle className="h-3 w-3 text-green-600" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Step 2: Loan Details */}
        {currentStep === 2 && selectedProduct && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Loan Details</h2>
              <Button variant="outline" size="sm" onClick={() => setCurrentStep(1)}>
                Change Product
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{selectedProduct.name}</CardTitle>
                <CardDescription>Fill in your loan requirements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">Loan Amount (UGX)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      min={selectedProduct.minAmount}
                      max={selectedProduct.maxAmount}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Min: UGX {(selectedProduct.minAmount / 1000).toFixed(0)}K, Max: UGX{" "}
                      {(selectedProduct.maxAmount / 1000000).toFixed(1)}M
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="tenure">Repayment Period (Months)</Label>
                    <Select value={tenure} onValueChange={setTenure}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select tenure" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: selectedProduct.maxTenure - selectedProduct.minTenure + 1 }, (_, i) => {
                          const months = selectedProduct.minTenure + i
                          return (
                            <SelectItem key={months} value={months.toString()}>
                              {months} months
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="purpose">Loan Purpose</Label>
                  <Textarea
                    id="purpose"
                    placeholder="Describe how you plan to use this loan"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="income">Monthly Income (UGX)</Label>
                  <Input
                    id="income"
                    type="number"
                    placeholder="Enter your monthly income"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                  />
                </div>

                {/* Loan Calculator */}
                {loanDetails && (
                  <Card className="bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center">
                        <Calculator className="h-4 w-4 mr-2" />
                        Loan Calculation
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span>Monthly Payment:</span>
                        <span className="font-semibold">UGX {(loanDetails.monthlyPayment / 1000).toFixed(0)}K</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Interest:</span>
                        <span className="font-semibold">UGX {(loanDetails.totalInterest / 1000).toFixed(0)}K</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Repayment:</span>
                        <span className="font-semibold">UGX {(loanDetails.totalPayment / 1000).toFixed(0)}K</span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Button
                  onClick={() => setCurrentStep(3)}
                  className="w-full"
                  disabled={!loanAmount || !tenure || !purpose || !monthlyIncome}
                >
                  Continue to Review
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 3: Guarantors & Review */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Guarantors & Review</h2>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Guarantor Information</CardTitle>
                <CardDescription>Provide at least one guarantor (optional for some products)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Guarantor 1</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <Input
                      placeholder="Full Name"
                      value={guarantor1.name}
                      onChange={(e) => setGuarantor1((prev) => ({ ...prev, name: e.target.value }))}
                    />
                    <Input
                      placeholder="Phone Number"
                      value={guarantor1.phone}
                      onChange={(e) => setGuarantor1((prev) => ({ ...prev, phone: e.target.value }))}
                    />
                    <Input
                      placeholder="Relationship"
                      value={guarantor1.relationship}
                      onChange={(e) => setGuarantor1((prev) => ({ ...prev, relationship: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Guarantor 2 (Optional)</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <Input
                      placeholder="Full Name"
                      value={guarantor2.name}
                      onChange={(e) => setGuarantor2((prev) => ({ ...prev, name: e.target.value }))}
                    />
                    <Input
                      placeholder="Phone Number"
                      value={guarantor2.phone}
                      onChange={(e) => setGuarantor2((prev) => ({ ...prev, phone: e.target.value }))}
                    />
                    <Input
                      placeholder="Relationship"
                      value={guarantor2.relationship}
                      onChange={(e) => setGuarantor2((prev) => ({ ...prev, relationship: e.target.value }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Application Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Loan Product:</span>
                  <span className="font-medium">{selectedProduct.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Amount:</span>
                  <span className="font-medium">UGX {(Number.parseFloat(loanAmount) / 1000).toFixed(0)}K</span>
                </div>
                <div className="flex justify-between">
                  <span>Tenure:</span>
                  <span className="font-medium">{tenure} months</span>
                </div>
                <div className="flex justify-between">
                  <span>Interest Rate:</span>
                  <span className="font-medium">{selectedProduct.interestRate}%</span>
                </div>
                {loanDetails && (
                  <div className="flex justify-between">
                    <span>Monthly Payment:</span>
                    <span className="font-medium">UGX {(loanDetails.monthlyPayment / 1000).toFixed(0)}K</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex space-x-3">
              <Button variant="outline" onClick={() => setCurrentStep(2)} className="flex-1">
                Back
              </Button>
              <Button onClick={handleSubmitApplication} className="flex-1" disabled={isSubmitting || !guarantor1.name}>
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {currentStep === 4 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold">Application Submitted!</h2>
            <p className="text-muted-foreground">
              Your loan application has been successfully submitted. You will receive updates via SMS and in your
              portal.
            </p>

            <Card>
              <CardContent className="pt-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Application ID:</span>
                    <span className="font-medium">LA{Date.now().toString().slice(-6)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Expected Processing:</span>
                    <span className="font-medium">{selectedProduct.processingTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge variant="outline">Under Review</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex space-x-3">
              <Button variant="outline" onClick={() => router.push("/client-portal")} className="flex-1">
                Back to Dashboard
              </Button>
              <Button
                onClick={() => {
                  setCurrentStep(1)
                  setSelectedProduct(null)
                  setLoanAmount("")
                  setTenure("")
                  setPurpose("")
                  setMonthlyIncome("")
                  setGuarantor1({ name: "", phone: "", relationship: "" })
                  setGuarantor2({ name: "", phone: "", relationship: "" })
                }}
                className="flex-1"
              >
                Apply for Another Loan
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
