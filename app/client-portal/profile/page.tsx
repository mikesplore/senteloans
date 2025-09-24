"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  Camera,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  Smartphone,
  Building,
  Shield,
  Eye,
  EyeOff,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const [session, setSession] = useState(null)
  const [currentClient, setCurrentClient] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("personal")
  const [showPassword, setShowPassword] = useState(false)

  // Form states
  const [personalInfo, setPersonalInfo] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: "",
    maritalStatus: "",
    occupation: "",
    monthlyIncome: "",
    village: "",
    district: "",
    emergencyContact: "",
    emergencyPhone: "",
  })

  const [kycDocuments, setKycDocuments] = useState({
    nationalId: { status: "pending", file: null, uploadDate: null },
    passport: { status: "not-uploaded", file: null, uploadDate: null },
    proofOfAddress: { status: "pending", file: null, uploadDate: null },
    incomeProof: { status: "not-uploaded", file: null, uploadDate: null },
  })

  const [paymentMethods, setPaymentMethods] = useState({
    mobileMoney: [
      { provider: "MTN Mobile Money", number: "", status: "not-linked" },
      { provider: "Airtel Money", number: "", status: "not-linked" },
    ],
    bankAccount: {
      bankName: "",
      accountNumber: "",
      accountName: "",
      status: "not-linked",
    },
  })

  const [securitySettings, setSecuritySettings] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: false,
    smsNotifications: true,
    emailNotifications: true,
  })

  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch("/api/client/me", { cache: "no-store" })
        if (!res.ok) {
          router.push(`/client-login?redirect=${encodeURIComponent("/client-portal/profile")}`)
          return
        }
        const data = await res.json()
        if (cancelled) return
        setSession({ institution: data.institution })
        setCurrentClient(data.client)
        // Map minimal fields available from /api/client/me; rest remain empty until extended endpoints
        setPersonalInfo({
          fullName: data.client.fullName || "",
          email: data.client.email || "",
          phoneNumber: data.client.phone || "",
          dateOfBirth: "",
          gender: "",
          maritalStatus: "",
          occupation: "",
          monthlyIncome: "",
          village: "",
          district: "",
          emergencyContact: "",
          emergencyPhone: "",
        })
        setKycDocuments({
          nationalId: {
            status: data.client.kycStatus === "Verified" ? "verified" : "pending",
            file: null,
            uploadDate: null,
          },
          passport: { status: "not-uploaded", file: null, uploadDate: null },
          proofOfAddress: {
            status: data.client.kycStatus === "Verified" ? "verified" : "pending",
            file: null,
            uploadDate: null,
          },
          incomeProof: { status: "not-uploaded", file: null, uploadDate: null },
        })
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [router])

  const calculateKycProgress = () => {
    const totalDocs = Object.keys(kycDocuments).length
    const verifiedDocs = Object.values(kycDocuments).filter((doc) => doc.status === "verified").length
    return Math.round((verifiedDocs / totalDocs) * 100)
  }

  const handlePersonalInfoSave = () => {
    // Mock save operation
    setIsEditing(false)
    // In real app, this would make an API call
    console.log("Saving personal info:", personalInfo)
  }

  const handleDocumentUpload = (docType, file) => {
    setKycDocuments((prev) => ({
      ...prev,
      [docType]: {
        ...prev[docType],
        file: file,
        status: "pending",
        uploadDate: new Date().toISOString().split("T")[0],
      },
    }))
    // In real app, this would upload to server
    console.log(`Uploading ${docType}:`, file)
  }

  const handlePaymentMethodSave = (type, data) => {
    if (type === "mobile") {
      setPaymentMethods((prev) => ({
        ...prev,
        mobileMoney: prev.mobileMoney.map((method) =>
          method.provider === data.provider ? { ...method, number: data.number, status: "linked" } : method,
        ),
      }))
    } else if (type === "bank") {
      setPaymentMethods((prev) => ({
        ...prev,
        bankAccount: { ...data, status: "linked" },
      }))
    }
    console.log(`Saving ${type} payment method:`, data)
  }

  const handlePasswordChange = () => {
    if (securitySettings.newPassword !== securitySettings.confirmPassword) {
      alert("Passwords don't match")
      return
    }
    // Mock password change
    console.log("Changing password")
    setSecuritySettings((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }))
    alert("Password changed successfully")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!session || !currentClient) {
    return null
  }

  const institution = session.institution
  const clientTerminology = institution?.config?.clientTerminology || "Member"
  const kycProgress = calculateKycProgress()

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
            <h1 className="text-lg font-semibold">My Profile</h1>
            <p className="text-sm opacity-90">Manage your account information</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Profile Summary */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-primary rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">
                  {currentClient.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold">{currentClient.fullName}</h2>
                <p className="text-muted-foreground">{currentClient.phoneNumber}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant={currentClient.kycStatus === "Verified" ? "default" : "outline"}>
                    {currentClient.kycStatus === "Verified" && <CheckCircle className="w-3 h-3 mr-1" />}
                    {currentClient.kycStatus === "Pending" && <Clock className="w-3 h-3 mr-1" />}
                    {currentClient.kycStatus}
                  </Badge>
                  <Badge variant="outline">
                    {clientTerminology} since {currentClient.joinDate}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KYC Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              KYC Verification Progress
            </CardTitle>
            <CardDescription>Complete your verification to unlock all features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Verification Progress</span>
                <span>{kycProgress}% Complete</span>
              </div>
              <Progress value={kycProgress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {kycProgress === 100
                  ? "Verification complete!"
                  : `${4 - Math.floor(kycProgress / 25)} documents remaining`}
              </p>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="personal" className="text-xs">
              Personal
            </TabsTrigger>
            <TabsTrigger value="kyc" className="text-xs">
              KYC
            </TabsTrigger>
            <TabsTrigger value="payment" className="text-xs">
              Payment
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs">
              Security
            </TabsTrigger>
          </TabsList>

          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Personal Information</CardTitle>
                  <Button
                    size="sm"
                    variant={isEditing ? "default" : "outline"}
                    onClick={() => (isEditing ? handlePersonalInfoSave() : setIsEditing(true))}
                  >
                    {isEditing ? "Save Changes" : "Edit Profile"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={personalInfo.fullName}
                      onChange={(e) => setPersonalInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={personalInfo.email}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, email: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={personalInfo.phoneNumber}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Input
                        id="dob"
                        type="date"
                        value={personalInfo.dateOfBirth}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="gender">Gender</Label>
                      <Select
                        value={personalInfo.gender}
                        onValueChange={(value) => setPersonalInfo((prev) => ({ ...prev, gender: value }))}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="marital">Marital Status</Label>
                      <Select
                        value={personalInfo.maritalStatus}
                        onValueChange={(value) => setPersonalInfo((prev) => ({ ...prev, maritalStatus: value }))}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">Single</SelectItem>
                          <SelectItem value="married">Married</SelectItem>
                          <SelectItem value="divorced">Divorced</SelectItem>
                          <SelectItem value="widowed">Widowed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="occupation">Occupation</Label>
                      <Input
                        id="occupation"
                        value={personalInfo.occupation}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, occupation: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="income">Monthly Income (UGX)</Label>
                    <Input
                      id="income"
                      type="number"
                      value={personalInfo.monthlyIncome}
                      onChange={(e) => setPersonalInfo((prev) => ({ ...prev, monthlyIncome: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="village">Village/Area</Label>
                      <Input
                        id="village"
                        value={personalInfo.village}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, village: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="district">District</Label>
                      <Input
                        id="district"
                        value={personalInfo.district}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, district: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="emergency">Emergency Contact Name</Label>
                      <Input
                        id="emergency"
                        value={personalInfo.emergencyContact}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, emergencyContact: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="emergencyPhone">Emergency Contact Phone</Label>
                      <Input
                        id="emergencyPhone"
                        value={personalInfo.emergencyPhone}
                        onChange={(e) => setPersonalInfo((prev) => ({ ...prev, emergencyPhone: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* KYC Documents Tab */}
          <TabsContent value="kyc" className="space-y-4">
            <div className="space-y-4">
              {Object.entries(kycDocuments).map(([docType, doc]) => (
                <Card key={docType}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base capitalize">
                          {docType.replace(/([A-Z])/g, " $1").trim()}
                        </CardTitle>
                        <CardDescription>
                          {docType === "nationalId" && "Upload a clear photo of your National ID"}
                          {docType === "passport" && "Upload your passport photo page (optional)"}
                          {docType === "proofOfAddress" && "Upload utility bill or bank statement"}
                          {docType === "incomeProof" && "Upload salary slip or business license"}
                        </CardDescription>
                      </div>
                      <Badge
                        variant={
                          doc.status === "verified" ? "default" : doc.status === "pending" ? "outline" : "secondary"
                        }
                      >
                        {doc.status === "verified" && <CheckCircle className="w-3 h-3 mr-1" />}
                        {doc.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                        {doc.status === "not-uploaded" && <AlertCircle className="w-3 h-3 mr-1" />}
                        {doc.status.replace("-", " ")}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {doc.uploadDate && <p className="text-sm text-muted-foreground">Uploaded on: {doc.uploadDate}</p>}

                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const input = document.createElement("input")
                            input.type = "file"
                            input.accept = "image/*"
                            input.onchange = (e) => {
                              const file = e.target.files[0]
                              if (file) handleDocumentUpload(docType, file)
                            }
                            input.click()
                          }}
                          className="bg-transparent"
                        >
                          <Camera className="h-4 w-4 mr-2" />
                          Take Photo
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const input = document.createElement("input")
                            input.type = "file"
                            input.accept = "image/*,.pdf"
                            input.onchange = (e) => {
                              const file = e.target.files[0]
                              if (file) handleDocumentUpload(docType, file)
                            }
                            input.click()
                          }}
                          className="bg-transparent"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload File
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Payment Methods Tab */}
          <TabsContent value="payment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center">
                  <Smartphone className="h-4 w-4 mr-2" />
                  Mobile Money Accounts
                </CardTitle>
                <CardDescription>Link your mobile money accounts for easy payments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {paymentMethods.mobileMoney.map((method, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Smartphone className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{method.provider}</p>
                        <p className="text-sm text-muted-foreground">
                          {method.status === "linked" ? method.number : "Not linked"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={method.status === "linked" ? "default" : "outline"}>
                        {method.status === "linked" ? "Linked" : "Not Linked"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const number = prompt(`Enter your ${method.provider} number:`)
                          if (number) {
                            handlePaymentMethodSave("mobile", { provider: method.provider, number })
                          }
                        }}
                        className="bg-transparent"
                      >
                        {method.status === "linked" ? "Update" : "Link"}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center">
                  <Building className="h-4 w-4 mr-2" />
                  Bank Account
                </CardTitle>
                <CardDescription>Link your bank account for loan disbursements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Building className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {paymentMethods.bankAccount.status === "linked"
                            ? paymentMethods.bankAccount.bankName
                            : "Bank Account"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {paymentMethods.bankAccount.status === "linked"
                            ? `****${paymentMethods.bankAccount.accountNumber.slice(-4)}`
                            : "Not linked"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={paymentMethods.bankAccount.status === "linked" ? "default" : "outline"}>
                        {paymentMethods.bankAccount.status === "linked" ? "Linked" : "Not Linked"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const bankName = prompt("Enter bank name:")
                          const accountNumber = prompt("Enter account number:")
                          const accountName = prompt("Enter account name:")
                          if (bankName && accountNumber && accountName) {
                            handlePaymentMethodSave("bank", { bankName, accountNumber, accountName })
                          }
                        }}
                        className="bg-transparent"
                      >
                        {paymentMethods.bankAccount.status === "linked" ? "Update" : "Link"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings Tab */}
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Change Password</CardTitle>
                <CardDescription>Update your account password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showPassword ? "text" : "password"}
                      value={securitySettings.currentPassword}
                      onChange={(e) => setSecuritySettings((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={securitySettings.newPassword}
                    onChange={(e) => setSecuritySettings((prev) => ({ ...prev, newPassword: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={securitySettings.confirmPassword}
                    onChange={(e) => setSecuritySettings((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  />
                </div>
                <Button onClick={handlePasswordChange} className="w-full">
                  Update Password
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Notification Preferences</CardTitle>
                <CardDescription>Choose how you want to receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-muted-foreground">Receive payment reminders via SMS</p>
                  </div>
                  <Button
                    variant={securitySettings.smsNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setSecuritySettings((prev) => ({ ...prev, smsNotifications: !prev.smsNotifications }))
                    }
                  >
                    {securitySettings.smsNotifications ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">Receive statements and updates via email</p>
                  </div>
                  <Button
                    variant={securitySettings.emailNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setSecuritySettings((prev) => ({ ...prev, emailNotifications: !prev.emailNotifications }))
                    }
                  >
                    {securitySettings.emailNotifications ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
