"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Phone, MapPin, Briefcase, Users, FileText, Upload, DollarSign } from "lucide-react"
import { useRouter } from "next/navigation"
import { getSession } from "@/lib/session"

interface MemberRegistrationFormProps {
  onClose?: () => void // Made onClose prop optional for use in dedicated page
}

export function MemberRegistrationForm({ onClose }: MemberRegistrationFormProps) {
  const router = useRouter()
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    const sessionData = getSession()
    setSession(sessionData)
  }, [])

  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "",
    maritalStatus: "",
    memberType: "",
    phoneNumber: "",
    email: "",
    nationalId: "",
    district: "",
    village: "",
    occupation: "",
    monthlyIncome: "",
    loanOfficer: "",
    nextOfKinName: "",
    nextOfKinRelationship: "",
    nextOfKinPhone: "",
    passportPhoto: null as File | null,
    nationalIdFront: null as File | null,
    nationalIdBack: null as File | null,
    numberOfShares: "",
    shareValue: "50000", // Default share value from settings
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Here you would typically send the data to your backend
    console.log("New member registration:", formData)

    if (onClose) {
      onClose()
    } else {
      router.push("/users")
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileChange = (field: string, file: File | null) => {
    setFormData((prev) => ({ ...prev, [field]: file }))
  }

  const handleCancel = () => {
    if (onClose) {
      onClose()
    } else {
      router.push("/users")
    }
  }

  const clientTerminology = session?.institution?.config?.clientTerminology || "Member"
  const isMoneyLender = session?.institution?.type === "MONEY_LENDER"
  const isSacco = session?.institution?.type === "SACCO"
  const sharesEnabled = session?.institution?.config?.modules?.shares

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Add New {clientTerminology}</h1>
        <p className="text-gray-600">Fill in the details for the new {clientTerminology.toLowerCase()} registration.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Information */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2 text-primary" />
              Personal Information
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Basic {clientTerminology.toLowerCase()} details and identification
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">
                Full Name *
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                placeholder="e.g., John Doe Mukasa"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nationalId" className="text-sm font-medium text-gray-700">
                National ID Number *
              </Label>
              <Input
                id="nationalId"
                value={formData.nationalId}
                onChange={(e) => handleInputChange("nationalId", e.target.value)}
                placeholder="e.g., CM1234567890123"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
          </div>
          {/* Demographic Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700">
                Date of Birth *
              </Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender" className="text-sm font-medium text-gray-700">
                Gender *
              </Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="maritalStatus" className="text-sm font-medium text-gray-700">
                Marital Status *
              </Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(value) => handleInputChange("maritalStatus", value)}
              >
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                  <SelectValue placeholder="Select marital status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Single">Single</SelectItem>
                  <SelectItem value="Married">Married</SelectItem>
                  <SelectItem value="Divorced">Divorced</SelectItem>
                  <SelectItem value="Widowed">Widowed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="memberType" className="text-sm font-medium text-gray-700">
                Member Type *
              </Label>
              <Select value={formData.memberType} onValueChange={(value) => handleInputChange("memberType", value)}>
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                  <SelectValue placeholder="Select member type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Individual">Individual</SelectItem>
                  <SelectItem value="Group">Group</SelectItem>
                  <SelectItem value="Corporate">Corporate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Phone className="h-5 w-5 mr-2 text-primary" />
              Contact Information
            </h2>
            <p className="text-sm text-gray-600 mt-1">Phone number and email address</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium text-gray-700">
                Phone Number *
              </Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                placeholder="e.g., +256701234567"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="e.g., member@email.com"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
        </div>

        {/* Location Information */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-primary" />
              Location Information
            </h2>
            <p className="text-sm text-gray-600 mt-1">Residence and address details</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="district" className="text-sm font-medium text-gray-700">
                District *
              </Label>
              <Select value={formData.district} onValueChange={(value) => handleInputChange("district", value)}>
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kampala">Kampala</SelectItem>
                  <SelectItem value="Wakiso">Wakiso</SelectItem>
                  <SelectItem value="Mukono">Mukono</SelectItem>
                  <SelectItem value="Entebbe">Entebbe</SelectItem>
                  <SelectItem value="Jinja">Jinja</SelectItem>
                  <SelectItem value="Mbarara">Mbarara</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="village" className="text-sm font-medium text-gray-700">
                Village/Area *
              </Label>
              <Input
                id="village"
                value={formData.village}
                onChange={(e) => handleInputChange("village", e.target.value)}
                placeholder="e.g., Nsambya Village"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
          </div>
        </div>

        {/* Employment Information */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Briefcase className="h-5 w-5 mr-2 text-primary" />
              Employment Information
            </h2>
            <p className="text-sm text-gray-600 mt-1">Occupation and income details</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="occupation" className="text-sm font-medium text-gray-700">
                Occupation *
              </Label>
              <Select value={formData.occupation} onValueChange={(value) => handleInputChange("occupation", value)}>
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                  <SelectValue placeholder="Select occupation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Teacher">Teacher</SelectItem>
                  <SelectItem value="Farmer">Farmer</SelectItem>
                  <SelectItem value="Small Business Owner">Small Business Owner</SelectItem>
                  <SelectItem value="Civil Servant">Civil Servant</SelectItem>
                  <SelectItem value="Healthcare Worker">Healthcare Worker</SelectItem>
                  <SelectItem value="Student">Student</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="monthlyIncome" className="text-sm font-medium text-gray-700">
                Monthly Income (UGX)
              </Label>
              <Input
                id="monthlyIncome"
                type="number"
                value={formData.monthlyIncome}
                onChange={(e) => handleInputChange("monthlyIncome", e.target.value)}
                placeholder="e.g., 500000"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
        </div>

        {/* Next of Kin Information */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Users className="h-5 w-5 mr-2 text-primary" />
              Next of Kin Information
            </h2>
            <p className="text-sm text-gray-600 mt-1">Emergency contact and beneficiary details</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="nextOfKinName" className="text-sm font-medium text-gray-700">
                Full Name *
              </Label>
              <Input
                id="nextOfKinName"
                value={formData.nextOfKinName}
                onChange={(e) => handleInputChange("nextOfKinName", e.target.value)}
                placeholder="e.g., Mary Nakamya"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextOfKinRelationship" className="text-sm font-medium text-gray-700">
                Relationship *
              </Label>
              <Select
                value={formData.nextOfKinRelationship}
                onValueChange={(value) => handleInputChange("nextOfKinRelationship", value)}
              >
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary">
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Spouse">Spouse</SelectItem>
                  <SelectItem value="Father">Father</SelectItem>
                  <SelectItem value="Mother">Mother</SelectItem>
                  <SelectItem value="Son">Son</SelectItem>
                  <SelectItem value="Daughter">Daughter</SelectItem>
                  <SelectItem value="Brother">Brother</SelectItem>
                  <SelectItem value="Sister">Sister</SelectItem>
                  <SelectItem value="Uncle">Uncle</SelectItem>
                  <SelectItem value="Aunt">Aunt</SelectItem>
                  <SelectItem value="Friend">Friend</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextOfKinPhone" className="text-sm font-medium text-gray-700">
                Phone Number *
              </Label>
              <Input
                id="nextOfKinPhone"
                value={formData.nextOfKinPhone}
                onChange={(e) => handleInputChange("nextOfKinPhone", e.target.value)}
                placeholder="e.g., +256701234567"
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-primary" />
              Documents
            </h2>
            <p className="text-sm text-gray-600 mt-1">Upload required identification documents</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="passportPhoto" className="text-sm font-medium text-gray-700">
                Passport Size Photo *
              </Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <Input
                  id="passportPhoto"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange("passportPhoto", e.target.files?.[0] || null)}
                  className="hidden"
                  required
                />
                <Label htmlFor="passportPhoto" className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                  Click to upload photo
                </Label>
                {formData.passportPhoto && <p className="text-xs text-green-600 mt-1">{formData.passportPhoto.name}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nationalIdFront" className="text-sm font-medium text-gray-700">
                National ID (Front) *
              </Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <Input
                  id="nationalIdFront"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange("nationalIdFront", e.target.files?.[0] || null)}
                  className="hidden"
                  required
                />
                <Label htmlFor="nationalIdFront" className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                  Click to upload front
                </Label>
                {formData.nationalIdFront && (
                  <p className="text-xs text-green-600 mt-1">{formData.nationalIdFront.name}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nationalIdBack" className="text-sm font-medium text-gray-700">
                National ID (Back) *
              </Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <Input
                  id="nationalIdBack"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange("nationalIdBack", e.target.files?.[0] || null)}
                  className="hidden"
                  required
                />
                <Label htmlFor="nationalIdBack" className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                  Click to upload back
                </Label>
                {formData.nationalIdBack && (
                  <p className="text-xs text-green-600 mt-1">{formData.nationalIdBack.name}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Assignment - Only show for Money Lenders */}
        {isMoneyLender && (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-lg font-medium text-gray-900">Assignment</h2>
              <p className="text-sm text-gray-600 mt-1">
                Assign loan officer to this {clientTerminology.toLowerCase()}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="loanOfficer" className="text-sm font-medium text-gray-700">
                Loan Officer *
              </Label>
              <Select value={formData.loanOfficer} onValueChange={(value) => handleInputChange("loanOfficer", value)}>
                <SelectTrigger className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary max-w-md">
                  <SelectValue placeholder="Select loan officer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Annet Mukasa">Annet Mukasa</SelectItem>
                  <SelectItem value="Samuel Kato">Samuel Kato</SelectItem>
                  <SelectItem value="Grace Namugga">Grace Namugga</SelectItem>
                  <SelectItem value="David Ssemakula">David Ssemakula</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Share Information - Only show for SACCOs with shares enabled */}
        {sharesEnabled && (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <DollarSign className="h-5 w-5 mr-2 text-primary" />
                Share Information
              </h2>
              <p className="text-sm text-gray-600 mt-1">Initial share purchase for membership</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="numberOfShares" className="text-sm font-medium text-gray-700">
                  Number of Shares *
                </Label>
                <Input
                  id="numberOfShares"
                  type="number"
                  min="10"
                  value={formData.numberOfShares}
                  onChange={(e) => handleInputChange("numberOfShares", e.target.value)}
                  placeholder="Minimum 10 shares"
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
                <p className="text-xs text-gray-500">Minimum 10 shares required</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="shareValue" className="text-sm font-medium text-gray-700">
                  Value per Share (UGX)
                </Label>
                <Input
                  id="shareValue"
                  type="number"
                  value={formData.shareValue}
                  onChange={(e) => handleInputChange("shareValue", e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                  readOnly
                />
                <p className="text-xs text-gray-500">Fixed by {isSacco ? "SACCO" : "institution"} policy</p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Total Share Value</Label>
                <div className="border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-700">
                  UGX {(Number(formData.numberOfShares) * Number(formData.shareValue) || 0).toLocaleString()}
                </div>
                <p className="text-xs text-gray-500">Calculated automatically</p>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent"
          >
            Cancel
          </Button>
          <Button type="submit" className="px-6 py-2 bg-primary text-white hover:bg-primary/90">
            Register {clientTerminology}
          </Button>
        </div>
      </form>
    </div>
  )
}
