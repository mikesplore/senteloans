"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Save, User, SettingsIcon, DollarSign } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"

interface SaccoSettings {
  currency: string
  minShares: number
  shareAmount: number
  interestRate: number
  penaltyRate: number
  saccoName: string
  registrationNumber: string
}

interface AdminProfile {
  fullName: string
  email: string
  phoneNumber: string
  role: string
}

export default function SettingsPage() {
  const [saccoSettings, setSaccoSettings] = useState<SaccoSettings>({
    currency: "UGX",
    minShares: 10,
    shareAmount: 50000,
    interestRate: 2.5,
    penaltyRate: 5.0,
    saccoName: "Kampala Unity SACCO",
    registrationNumber: "SACCO-2024-001",
  })

  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    fullName: "Sarah Nakamya",
    email: "sarah.nakamya@kampalaunitysacco.ug",
    phoneNumber: "+256 700 123 456",
    role: "SACCO Manager",
  })

  const [isSaving, setIsSaving] = useState(false)

  const handleSaccoSettingsChange = (field: keyof SaccoSettings, value: string | number) => {
    setSaccoSettings((prev) => ({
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
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSaving(false)
    // Show success message (in real app, use toast)
    alert("Settings saved successfully!")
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
                  <p className="text-muted-foreground">Manage your SACCO configuration and admin profile</p>
                </div>
                <Button onClick={handleSaveSettings} disabled={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* SACCO Configuration */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <SettingsIcon className="h-5 w-5" />
                      SACCO Configuration
                    </CardTitle>
                    <CardDescription>Configure your SACCO's operational settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="saccoName">SACCO Name</Label>
                        <Input
                          id="saccoName"
                          value={saccoSettings.saccoName}
                          onChange={(e) => handleSaccoSettingsChange("saccoName", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="registrationNumber">Registration Number</Label>
                        <Input
                          id="registrationNumber"
                          value={saccoSettings.registrationNumber}
                          onChange={(e) => handleSaccoSettingsChange("registrationNumber", e.target.value)}
                        />
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="currency">Preferred Currency</Label>
                      <Select
                        value={saccoSettings.currency}
                        onValueChange={(value) => handleSaccoSettingsChange("currency", value)}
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

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="minShares">Minimum Number of Shares</Label>
                        <Input
                          id="minShares"
                          type="number"
                          value={saccoSettings.minShares}
                          onChange={(e) => handleSaccoSettingsChange("minShares", Number.parseInt(e.target.value))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="shareAmount">Amount per Share ({saccoSettings.currency})</Label>
                        <Input
                          id="shareAmount"
                          type="number"
                          value={saccoSettings.shareAmount}
                          onChange={(e) => handleSaccoSettingsChange("shareAmount", Number.parseInt(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="interestRate">Interest Rate (%)</Label>
                        <Input
                          id="interestRate"
                          type="number"
                          step="0.1"
                          value={saccoSettings.interestRate}
                          onChange={(e) => handleSaccoSettingsChange("interestRate", Number.parseFloat(e.target.value))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="penaltyRate">Penalty Rate (%)</Label>
                        <Input
                          id="penaltyRate"
                          type="number"
                          step="0.1"
                          value={saccoSettings.penaltyRate}
                          onChange={(e) => handleSaccoSettingsChange("penaltyRate", Number.parseFloat(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="pt-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        <span>
                          Minimum capital requirement: {saccoSettings.currency}{" "}
                          {(saccoSettings.minShares * saccoSettings.shareAmount).toLocaleString()}
                        </span>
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
