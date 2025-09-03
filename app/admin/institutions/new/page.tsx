"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Building2, User, Settings, CheckCircle } from "lucide-react"
import { type InstitutionType, institutionTypeConfigs } from "@/lib/config"
import Link from "next/link"

type Step = "basic" | "type" | "config" | "admin" | "confirm"

export default function NewInstitutionPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<Step>("basic")
  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    registrationNumber: "",
    licenseNumber: "",
    type: "" as InstitutionType,
    adminName: "",
    adminEmail: "",
    adminPhone: "",
    adminPassword: "",
    modules: {
      savings: true,
      shares: true,
      loans: true,
    },
    features: {
      membershipNumbers: true,
      dividends: true,
      collateralTracking: false,
    },
  })

  const steps = [
    { id: "basic", title: "Basic Details", icon: Building2 },
    { id: "type", title: "Institution Type", icon: Settings },
    { id: "config", title: "Configuration", icon: Settings },
    { id: "admin", title: "Admin User", icon: User },
    { id: "confirm", title: "Confirm", icon: CheckCircle },
  ]

  const generatePassword = () => {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*"
    let password = ""
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return password
  }

  const handleNext = () => {
    const stepOrder: Step[] = ["basic", "type", "config", "admin", "confirm"]
    const currentIndex = stepOrder.indexOf(currentStep)
    if (currentIndex < stepOrder.length - 1) {
      const nextStep = stepOrder[currentIndex + 1]
      if (nextStep === "admin" && !formData.adminPassword) {
        setFormData((prev) => ({ ...prev, adminPassword: generatePassword() }))
      }
      setCurrentStep(nextStep)
    }
  }

  const handleBack = () => {
    const stepOrder: Step[] = ["basic", "type", "config", "admin", "confirm"]
    const currentIndex = stepOrder.indexOf(currentStep)
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1])
    }
  }

  const handleTypeSelection = (type: InstitutionType) => {
    const config = institutionTypeConfigs[type]
    setFormData({
      ...formData,
      type,
      modules: { ...config.modules! },
      features: { ...config.features! },
    })
  }

  const handleSubmit = () => {
    console.log("Creating institution:", formData)
    router.push("/admin/institutions")
  }

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {steps.map((step, index) => {
        const isActive = step.id === currentStep
        const isCompleted = steps.findIndex((s) => s.id === currentStep) > index

        return (
          <div key={step.id} className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                isActive
                  ? "bg-primary border-primary text-white"
                  : isCompleted
                    ? "bg-green-500 border-green-500 text-white"
                    : "border-gray-300 text-gray-400"
              }`}
            >
              <step.icon className="w-5 h-5" />
            </div>
            {index < steps.length - 1 && (
              <div className={`w-12 h-0.5 mx-2 ${isCompleted ? "bg-green-500" : "bg-gray-300"}`} />
            )}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-4 mb-6">
        <Link href="/admin/institutions">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Institutions
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-primary">Add New Institution</h1>
          <p className="text-muted-foreground">Onboard a new SACCO, MFI, or Money Lender</p>
        </div>
      </div>

      {renderStepIndicator()}

      <Card>
        <CardContent className="p-6">
          {currentStep === "basic" && (
            <div className="space-y-6">
              <CardHeader className="px-0">
                <CardTitle className="flex items-center">
                  <Building2 className="mr-2 h-5 w-5" />
                  Basic Institution Details
                </CardTitle>
              </CardHeader>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Institution Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Kampala Central SACCO"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person *</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g., John Mukasa"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="admin@institution.ug"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+256701234567"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Physical Address *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Plot 15, Kampala Road, Kampala"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input
                    id="registrationNumber"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                    placeholder="SACCO/2023/001"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="licenseNumber">License Number</Label>
                  <Input
                    id="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                    placeholder="ML/2023/045"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === "type" && (
            <div className="space-y-6">
              <CardHeader className="px-0">
                <CardTitle>Select Institution Type</CardTitle>
                <p className="text-muted-foreground">
                  This determines the features and modules available to the institution
                </p>
              </CardHeader>

              <div className="grid gap-4 md:grid-cols-3">
                {Object.entries(institutionTypeConfigs).map(([type, config]) => (
                  <Card
                    key={type}
                    className={`cursor-pointer transition-all ${
                      formData.type === type ? "ring-2 ring-primary" : "hover:shadow-md"
                    }`}
                    onClick={() => handleTypeSelection(type as InstitutionType)}
                  >
                    <CardContent className="p-4">
                      <div className="text-center space-y-2">
                        <Building2 className="h-8 w-8 mx-auto text-primary" />
                        <h3 className="font-semibold capitalize">
                          {type === "money-lender" ? "Money Lender" : type.toUpperCase()}
                        </h3>
                        <p className="text-sm text-muted-foreground">Client Term: {config.clientTerminology}</p>
                        <div className="text-xs space-y-1">
                          <div>Modules:</div>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(config.modules!).map(
                              ([module, enabled]) =>
                                enabled && (
                                  <span key={module} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                                    {module}
                                  </span>
                                ),
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {currentStep === "config" && (
            <div className="space-y-6">
              <CardHeader className="px-0">
                <CardTitle className="flex items-center">
                  <Settings className="mr-2 h-5 w-5" />
                  System Configuration
                </CardTitle>
                <p className="text-muted-foreground">
                  Customize modules and features for this {formData.type} institution
                </p>
              </CardHeader>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="font-semibold">Available Modules</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="loans-module">Loans Management</Label>
                        <p className="text-sm text-muted-foreground">
                          Loan applications, disbursements, and repayments
                        </p>
                      </div>
                      <input
                        id="loans-module"
                        type="checkbox"
                        checked={formData.modules.loans}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            modules: { ...formData.modules, loans: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="savings-module">Savings Management</Label>
                        <p className="text-sm text-muted-foreground">Savings accounts, deposits, and withdrawals</p>
                      </div>
                      <input
                        id="savings-module"
                        type="checkbox"
                        checked={formData.modules.savings}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            modules: { ...formData.modules, savings: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="shares-module">Shares Management</Label>
                        <p className="text-sm text-muted-foreground">Share purchases, transfers, and dividends</p>
                      </div>
                      <input
                        id="shares-module"
                        type="checkbox"
                        checked={formData.modules.shares}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            modules: { ...formData.modules, shares: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Additional Features</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="membership-numbers">Membership Numbers</Label>
                        <p className="text-sm text-muted-foreground">Auto-generate unique member IDs</p>
                      </div>
                      <input
                        id="membership-numbers"
                        type="checkbox"
                        checked={formData.features.membershipNumbers}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            features: { ...formData.features, membershipNumbers: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="dividends">Dividend Management</Label>
                        <p className="text-sm text-muted-foreground">Calculate and distribute dividends</p>
                      </div>
                      <input
                        id="dividends"
                        type="checkbox"
                        checked={formData.features.dividends}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            features: { ...formData.features, dividends: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="collateral-tracking">Collateral Tracking</Label>
                        <p className="text-sm text-muted-foreground">Track loan collateral and security</p>
                      </div>
                      <input
                        id="collateral-tracking"
                        type="checkbox"
                        checked={formData.features.collateralTracking}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            features: { ...formData.features, collateralTracking: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> These settings are pre-configured based on your selected institution type (
                  {formData.type}). You can customize them to match your specific operational needs.
                </p>
              </div>
            </div>
          )}

          {currentStep === "admin" && (
            <div className="space-y-6">
              <CardHeader className="px-0">
                <CardTitle className="flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  Create Admin User
                </CardTitle>
                <p className="text-muted-foreground">
                  This user will have full administrative access to the institution
                </p>
              </CardHeader>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="adminName">Full Name *</Label>
                  <Input
                    id="adminName"
                    value={formData.adminName}
                    onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                    placeholder="John Mukasa"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminPhone">Phone Number *</Label>
                  <Input
                    id="adminPhone"
                    value={formData.adminPhone}
                    onChange={(e) => setFormData({ ...formData, adminPhone: e.target.value })}
                    placeholder="+256701234567"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail">Email Address *</Label>
                <Input
                  id="adminEmail"
                  type="email"
                  value={formData.adminEmail}
                  onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                  placeholder="admin@institution.ug"
                />
                <p className="text-sm text-muted-foreground">This will be used for login credentials</p>

                {formData.adminPassword && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium text-yellow-800">Auto-generated Password</Label>
                        <div className="flex items-center space-x-2 mt-1">
                          <code className="px-2 py-1 bg-yellow-100 text-yellow-900 rounded text-sm font-mono">
                            {formData.adminPassword}
                          </code>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFormData({ ...formData, adminPassword: generatePassword() })}
                          >
                            Regenerate
                          </Button>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-yellow-700 mt-2">
                      Please save this password securely. The admin user will need this to log in to their dashboard.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentStep === "confirm" && (
            <div className="space-y-6">
              <CardHeader className="px-0">
                <CardTitle className="flex items-center">
                  <CheckCircle className="mr-2 h-5 w-5" />
                  Confirm Institution Setup
                </CardTitle>
              </CardHeader>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="font-semibold">Institution Details</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong>Name:</strong> {formData.name}
                    </div>
                    <div>
                      <strong>Type:</strong> {formData.type?.toUpperCase()}
                    </div>
                    <div>
                      <strong>Contact:</strong> {formData.contactPerson}
                    </div>
                    <div>
                      <strong>Email:</strong> {formData.email}
                    </div>
                    <div>
                      <strong>Phone:</strong> {formData.phone}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Admin User</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong>Name:</strong> {formData.adminName}
                    </div>
                    <div>
                      <strong>Email:</strong> {formData.adminEmail}
                    </div>
                    <div>
                      <strong>Phone:</strong> {formData.adminPhone}
                    </div>
                    <div>
                      <strong>Password:</strong>
                      <code className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs font-mono">
                        {formData.adminPassword}
                      </code>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">Configuration</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Enabled Modules</h4>
                    <div className="space-y-1">
                      {Object.entries(formData.modules).map(([module, enabled]) => (
                        <div key={module} className="flex items-center text-sm">
                          <span className={`w-2 h-2 rounded-full mr-2 ${enabled ? "bg-green-500" : "bg-gray-300"}`} />
                          {module.charAt(0).toUpperCase() + module.slice(1)}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-2">Features</h4>
                    <div className="space-y-1">
                      {Object.entries(formData.features).map(([feature, enabled]) => (
                        <div key={feature} className="flex items-center text-sm">
                          <span className={`w-2 h-2 rounded-full mr-2 ${enabled ? "bg-green-500" : "bg-gray-300"}`} />
                          {feature.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6 border-t">
            <Button variant="outline" onClick={handleBack} disabled={currentStep === "basic"}>
              Back
            </Button>

            {currentStep === "confirm" ? (
              <Button onClick={handleSubmit}>Create Institution</Button>
            ) : (
              <Button onClick={handleNext}>Next</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
