"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft, Save, Building2 } from "lucide-react"
import { mockInstitutions } from "@/lib/config"
import { notFound } from "next/navigation"

interface EditInstitutionPageProps {
  params: { id: string }
}

export default function EditInstitutionPage({ params }: EditInstitutionPageProps) {
  const router = useRouter()
  const institution = mockInstitutions.find((inst) => inst.id === params.id)

  if (!institution) {
    notFound()
  }

  const [formData, setFormData] = useState({
    name: institution.name,
    type: institution.type,
    contactPerson: institution.contactPerson,
    email: institution.email,
    phone: institution.phone,
    address: institution.address,
    status: institution.status,
    clientTerminology: institution.config.clientTerminology,
    modules: {
      savings: institution.config.modules.savings,
      loans: institution.config.modules.loans,
      shares: institution.config.modules.shares,
    },
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleModuleChange = (module: string, enabled: boolean) => {
    setFormData((prev) => ({
      ...prev,
      modules: { ...prev.modules, [module]: enabled },
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real app, this would be an API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      console.log("[v0] Institution updated:", formData)
      router.push(`/admin/institutions/${params.id}`)
    } catch (error) {
      console.error("[v0] Error updating institution:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href={`/admin/institutions/${params.id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Details
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Building2 className="mr-3 h-8 w-8" />
            Edit Institution
          </h1>
          <p className="text-muted-foreground">Update {institution.name} details and configuration</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Institution Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Institution Type</Label>
                <Select value={formData.type} onValueChange={(value) => handleInputChange("type", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sacco">SACCO</SelectItem>
                    <SelectItem value="mfi">Microfinance Institution</SelectItem>
                    <SelectItem value="money_lender">Money Lender</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="Suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contactPerson">Contact Person</Label>
                <Input
                  id="contactPerson"
                  value={formData.contactPerson}
                  onChange={(e) => handleInputChange("contactPerson", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  rows={3}
                  required
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>System Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="clientTerminology">Client Terminology</Label>
              <Select
                value={formData.clientTerminology}
                onValueChange={(value) => handleInputChange("clientTerminology", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Member">Member</SelectItem>
                  <SelectItem value="Client">Client</SelectItem>
                  <SelectItem value="Customer">Customer</SelectItem>
                  <SelectItem value="Borrower">Borrower</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <Label>Enabled Modules</Label>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="savings-module" className="font-medium">
                      Savings
                    </Label>
                    <p className="text-sm text-muted-foreground">Savings accounts and deposits</p>
                  </div>
                  <Switch
                    id="savings-module"
                    checked={formData.modules.savings}
                    onCheckedChange={(checked) => handleModuleChange("savings", checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="loans-module" className="font-medium">
                      Loans
                    </Label>
                    <p className="text-sm text-muted-foreground">Loan management and processing</p>
                  </div>
                  <Switch
                    id="loans-module"
                    checked={formData.modules.loans}
                    onCheckedChange={(checked) => handleModuleChange("loans", checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="shares-module" className="font-medium">
                      Shares
                    </Label>
                    <p className="text-sm text-muted-foreground">Share capital management</p>
                  </div>
                  <Switch
                    id="shares-module"
                    checked={formData.modules.shares}
                    onCheckedChange={(checked) => handleModuleChange("shares", checked)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <Link href={`/admin/institutions/${params.id}`}>
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  )
}
