"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Save, User, SettingsIcon, DollarSign, Lock } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { getSession, updateInstitutionConfig } from "@/lib/session"
import { useToast } from "@/components/ui/toast"

interface InstitutionConfig {
  modules: { loans: boolean; shares: boolean; savings: boolean; mobile_money: boolean }
  currency: string
  shareValue?: number
  minimumShares?: number
  maximumShares?: number
  clientTerminology: string
}

interface AdminProfile {
  fullName: string
  email: string
  phoneNumber: string
  role: string
}

export default function SettingsPage() {
  const { toast } = useToast()
  const [session, setSession] = useState<any>(null)
  const [institution, setInstitution] = useState<{ id: string; name: string; type: string } | null>(null)
  const [config, setConfig] = useState<InstitutionConfig | null>(null)

  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    fullName: "",
    email: "",
    phoneNumber: "",
    role: "",
  })

  const [isSavingInstitution, setIsSavingInstitution] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [pwdSaving, setPwdSaving] = useState(false)
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" })

  useEffect(() => {
    const sessionData = getSession()
    setSession(sessionData)
    ;(async () => {
      try {
        const [instRes, profRes] = await Promise.all([
          fetch("/api/institution/settings", { cache: "no-store" }),
          fetch("/api/institution/profile", { cache: "no-store" }),
        ])
        if (instRes.ok) {
          const inst = await instRes.json()
          setInstitution({ id: inst.id, name: inst.name, type: inst.type })
          setConfig(inst.config)
        }
        if (profRes.ok) {
          const prof = await profRes.json()
          setAdminProfile({
            fullName: prof.name || "",
            email: prof.email || "",
            phoneNumber: prof.phone || "",
            role: prof.role || "",
          })
        }
      } catch (_) {
        // swallow
      }
    })()
  }, [])

  const setConfigField = (field: keyof InstitutionConfig, value: any) => {
    setConfig((prev) => (prev ? { ...prev, [field]: value } : prev))
  }
  const setModule = (key: keyof InstitutionConfig["modules"], value: boolean) => {
    setConfig((prev) => (prev ? { ...prev, modules: { ...prev.modules, [key]: value } } : prev))
  }

  const handleAdminProfileChange = (field: keyof AdminProfile, value: string) => {
    setAdminProfile((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSaveInstitution = async () => {
    if (!config || !institution) return
    // basic client-side validations
    const isSaccoOrMfi = institution.type === "SACCO" || institution.type === "MFI"
    if (isSaccoOrMfi && config.modules.shares) {
      if (!config.shareValue || config.shareValue <= 0) {
        toast({ title: "Validation", description: "Please set a valid Value per Share for shares-enabled institutions.", variant: "warning" })
        return
      }
      if (typeof config.minimumShares === "number" && config.minimumShares < 0) {
        toast({ title: "Validation", description: "Minimum shares must be >= 0", variant: "warning" })
        return
      }
      if (
        typeof config.minimumShares === "number" &&
        typeof config.maximumShares === "number" &&
        config.minimumShares > config.maximumShares
      ) {
        toast({ title: "Validation", description: "Minimum shares cannot be greater than maximum shares", variant: "warning" })
        return
      }
    }

    setIsSavingInstitution(true)
    try {
      const a = await fetch("/api/institution/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      })
      if (!a.ok) {
        const { error } = await a.json()
        throw new Error(error || "Failed to save institution settings")
      }
      const updated = await a.json()
      // update local session config immediately so the app reflects changes without reload
      if (updated?.config) {
        try { updateInstitutionConfig(updated.config) } catch {}
        setConfig(updated.config)
      }
      toast({ title: "Saved", description: "Institution settings updated.", variant: "success" })
    } catch (e: any) {
      toast({ title: "Error", description: e?.message || "Failed to save settings", variant: "destructive" })
    } finally {
      setIsSavingInstitution(false)
    }
  }

  const handleSaveProfile = async () => {
    setIsSavingProfile(true)
    try {
      const b = await fetch("/api/institution/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: adminProfile.fullName, phone: adminProfile.phoneNumber }),
      })
      if (!b.ok) {
        const { error } = await b.json()
        throw new Error(error || "Failed to save profile")
      }
      toast({ title: "Saved", description: "Profile updated.", variant: "success" })
    } catch (e: any) {
      toast({ title: "Error", description: e?.message || "Failed to save profile", variant: "destructive" })
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    const { newPassword, confirmPassword } = passwords
    if (!newPassword || newPassword.length < 8) { toast({ title: "Validation", description: "Password must be at least 8 characters", variant: "warning" }); return }
    if (newPassword !== confirmPassword) { toast({ title: "Validation", description: "Passwords do not match", variant: "warning" }); return }
    setPwdSaving(true)
    try {
      const res = await fetch("/api/institution/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword, confirmPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to change password")
      toast({ title: "Saved", description: "Password changed successfully.", variant: "success" })
      setPasswords({ newPassword: "", confirmPassword: "" })
    } catch (e: any) {
      toast({ title: "Error", description: e?.message || "Failed to change password", variant: "destructive" })
    } finally {
      setPwdSaving(false)
    }
  }

  const getInstitutionTerminology = () => {
    if (!institution) return { name: "Institution", type: "Institution" }
    switch (institution.type) {
      case "SACCO":
        return { name: "SACCO", type: "SACCO" }
      case "MFI":
        return { name: "MFI", type: "Microfinance Institution" }
      case "Money Lender":
        return { name: "Money Lender", type: "Money Lending Business" }
      default:
        return { name: "Institution", type: "Institution" }
    }
  }

  const terminology = getInstitutionTerminology()

  if (!institution || !config) {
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
                        <Label>{terminology.name} Name</Label>
                        <Input value={institution.name} readOnly />
                      </div>
                      <div className="space-y-2">
                        <Label>Institution Type</Label>
                        <Input value={institution.type} readOnly />
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="currency">Preferred Currency</Label>
                      <Select value={config.currency} onValueChange={(value) => setConfigField("currency", value)}>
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

                    {((institution.type === "SACCO" || institution.type === "MFI") && true) && (
                      <div className="space-y-2">
                        <Label>Enable Shares</Label>
                        <div className="flex items-center gap-2">
                          <input
                            id="enableShares"
                            type="checkbox"
                            checked={!!config.modules.shares}
                            onChange={(e) => setModule("shares", e.target.checked)}
                          />
                          <Label htmlFor="enableShares" className="text-sm text-muted-foreground">
                            Allow members to hold shares (SACCO/MFI only)
                          </Label>
                        </div>
                      </div>
                    )}

                    {((institution.type === "SACCO" || institution.type === "MFI") && config.modules.shares) && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="minShares">Minimum Number of Shares</Label>
                            <Input
                              id="minShares"
                              type="number"
                              value={Number(config.minimumShares ?? 0)}
                              onChange={(e) => setConfigField("minimumShares", Number.parseInt(e.target.value || "0"))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="shareAmount">Value per Share ({config.currency})</Label>
                            <Input
                              id="shareAmount"
                              type="number"
                              value={Number(config.shareValue ?? 0)}
                              onChange={(e) => setConfigField("shareValue", Number.parseInt(e.target.value || "0"))}
                            />
                          </div>
                        </div>

                        <div className="pt-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <DollarSign className="h-4 w-4" />
                            <span>
                              Minimum capital requirement: {config.currency}{" "}
                              {((Number(config.minimumShares ?? 0) * Number(config.shareValue ?? 0)) || 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="clientTerm">Client Terminology</Label>
                        <Input
                          id="clientTerm"
                          value={config.clientTerminology}
                          onChange={(e) => setConfigField("clientTerminology", e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <Button onClick={handleSaveInstitution} disabled={isSavingInstitution}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSavingInstitution ? "Saving..." : "Save Institution Settings"}
                      </Button>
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

                    <div className="pt-2">
                      <Button onClick={handleSaveProfile} disabled={isSavingProfile}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSavingProfile ? "Saving..." : "Save Profile"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Security (Password Reset) */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lock className="h-5 w-5" />
                      Security
                    </CardTitle>
                    <CardDescription>Update your password</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleChangePassword} className="grid gap-3 max-w-md">
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input
                          id="newPassword"
                          type="password"
                          value={passwords.newPassword}
                          onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                          placeholder="At least 8 characters"
                          required
                          minLength={8}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={passwords.confirmPassword}
                          onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
                          required
                          minLength={8}
                        />
                      </div>
                      <div>
                        <Button type="submit" disabled={pwdSaving}>{pwdSaving ? "Updating..." : "Change Password"}</Button>
                      </div>
                    </form>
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
