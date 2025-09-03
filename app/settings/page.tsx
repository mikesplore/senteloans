"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Save, User, SettingsIcon, DollarSign } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { getSession } from "@/lib/session"
import { getCurrentInstitution } from "@/lib/mock-data"

interface InstitutionSettings {
  currency: string
  minShares: number
  shareAmount: number
  interestRate: number
  penaltyRate: number
  institutionName: string
  registrationNumber: string
}

interface AdminProfile {
  fullName: string
  email: string
  phoneNumber: string
  role: string
}

export default function SettingsPage() {
  const [session, setSession] = useState<any>(null)
  const [institution, setInstitution] = useState<any>(null)
  const [institutionSettings, setInstitutionSettings] = useState<InstitutionSettings>({
    currency: "UGX",
    minShares: 10,
    shareAmount: 50000,
    interestRate: 2.5,
    penaltyRate: 5.0,
    institutionName: "",
    registrationNumber: "",
  })

  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    fullName: "",
    email: "",
    phoneNumber: "",
    role: "",
  })

  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const sessionData = getSession()
    if (sessionData) {
      setSession(sessionData)
      const currentInstitution = getCurrentInstitution()
      if (currentInstitution) {
        setInstitution(currentInstitution)
        setInstitutionSettings({
          currency: "UGX",
          minShares: currentInstitution.type === "money-lender" ? 0 : 10,
          shareAmount: currentInstitution.type === "money-lender" ? 0 : 50000,
          interestRate: currentInstitution.type === "money-lender" ? 15.0 : 2.5,
          penaltyRate: currentInstitution.type === "money-lender" ? 10.0 : 5.0,
          institutionName: currentInstitution.name || "",
          registrationNumber: currentInstitution.registrationNumber || "",
        })

        setAdminProfile({
          fullName: sessionData.user?.name || "",
          email: sessionData.user?.email || "",
          phoneNumber: sessionData.user?.phone || "+256 700 000 000",
          role: sessionData.user?.role || "",
        })
      }
    }
  }, [])

  const handleInstitutionSettingsChange = (field: keyof InstitutionSettings, value: string | number) => {
    setInstitutionSettings((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleAdminProfileChange = (field: keyof AdminProfile, value: string) => {
    setAdminProfile((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSaving(false)
    alert("Settings saved successfully!")
  }

  const getInstitutionTerminology = () => {
    if (!institution) return { name: "Institution", type: "Institution" }

    switch (institution.type) {
      case "sacco":
        return { name: "SACCO", type: "SACCO" }
      case "mfi":
        return { name: "MFI", type: "Microfinance Institution" }
      case "money-lender":
        return { name: "Money Lender", type: "Money Lending Business" }
      default:
        return { name: "Institution", type: "Institution" }
    }
  }

  const terminology = getInstitutionTerminology()

  if (!session || !institution) {
    return (
      <div className="flex h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-6 max-w-6xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                  <p className="text-muted-foreground">
                    Manage your {terminology.type.toLowerCase()} configuration and admin profile
                  </p>
                </div>
                <Button onClick={handleSaveSettings} disabled={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Institution Configuration */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <SettingsIcon className="h-5 w-5" />
                      {terminology.name} Configuration
                    </CardTitle>
                    <CardDescription>
                      Configure your {terminology.type.toLowerCase()}'s operational settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="institutionName">{terminology.name} Name</Label>
                        <Input
                          id="institutionName"
                          value={institutionSettings.institutionName}
                          onChange={(e) => handleInstitutionSettingsChange("institutionName", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="registrationNumber">Registration Number</Label>
                        <Input
                          id="registrationNumber"
                          value={institutionSettings.registrationNumber}
                          onChange={(e) => handleInstitutionSettingsChange("registrationNumber", e.target.value)}
                        />
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="currency">Preferred Currency</Label>
                      <Select
                        value={institutionSettings.currency}
                        onValueChange={(value) => handleInstitutionSettingsChange("currency", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UGX">Ugandan Shilling (UGX)</SelectItem>
                          <SelectItem value="USD">US Dollar (USD)</SelectItem>
                          <SelectItem value="KES">Kenyan Shilling (KES)</SelectItem>
                          <SelectItem value="TZS">Tanzanian Shilling (TZS)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {institution?.config?.modules?.shares && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="minShares">Minimum Number of Shares</Label>
                            <Input
                              id="minShares"
                              type="number"
                              value={institutionSettings.minShares}
                              onChange={(e) =>
                                handleInstitutionSettingsChange("minShares", Number.parseInt(e.target.value))
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="shareAmount">Amount per Share ({institutionSettings.currency})</Label>
                            <Input
                              id="shareAmount"
                              type="number"
                              value={institutionSettings.shareAmount}
                              onChange={(e) =>
                                handleInstitutionSettingsChange("shareAmount", Number.parseInt(e.target.value))
                              }
                            />
                          </div>
                        </div>

                        <div className="pt-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <DollarSign className="h-4 w-4" />
                            <span>
                              Minimum capital requirement: {institutionSettings.currency}{" "}
                              {(institutionSettings.minShares * institutionSettings.shareAmount).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="interestRate">Interest Rate (%)</Label>
                        <Input
                          id="interestRate"
                          type="number"
                          step="0.1"
                          value={institutionSettings.interestRate}
                          onChange={(e) =>
                            handleInstitutionSettingsChange("interestRate", Number.parseFloat(e.target.value))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="penaltyRate">Penalty Rate (%)</Label>
                        <Input
                          id="penaltyRate"
                          type="number"
                          step="0.1"
                          value={institutionSettings.penaltyRate}
                          onChange={(e) =>
                            handleInstitutionSettingsChange("penaltyRate", Number.parseFloat(e.target.value))
                          }
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Admin Profile */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Admin Profile
                    </CardTitle>
                    <CardDescription>Manage your personal information and contact details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant="secondary">{adminProfile.role}</Badge>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={adminProfile.fullName}
                        onChange={(e) => handleAdminProfileChange("fullName", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={adminProfile.email}
                        onChange={(e) => handleAdminProfileChange("email", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        type="tel"
                        value={adminProfile.phoneNumber}
                        onChange={(e) => handleAdminProfileChange("phoneNumber", e.target.value)}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium">Security Settings</h4>
                      <div className="space-y-2">
                        <Button variant="outline" className="w-full justify-start bg-transparent">
                          Change Password
                        </Button>
                        <Button variant="outline" className="w-full justify-start bg-transparent">
                          Enable Two-Factor Authentication
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>System Preferences</CardTitle>
                  <CardDescription>Configure system-wide preferences and notifications</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select defaultValue="dd/mm/yyyy">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                          <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                          <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Time Zone</Label>
                      <Select defaultValue="eat">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="eat">East Africa Time (EAT)</SelectItem>
                          <SelectItem value="utc">UTC</SelectItem>
                          <SelectItem value="cat">Central Africa Time (CAT)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select defaultValue="en">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="sw">Swahili</SelectItem>
                          <SelectItem value="lg">Luganda</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
