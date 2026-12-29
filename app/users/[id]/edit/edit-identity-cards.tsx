import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload } from "@/components/ui/file-upload"
import type { EditDocs, EditFormData, EditFormField, KycDocType } from "./edit-form"

interface IdentityCardsProps {
  formData: EditFormData
  docs: EditDocs
  docUploading: Record<string, boolean>
  onChange: (field: EditFormField, value: string) => void
  onDocUpload: (docType: KycDocType, file: File) => Promise<void>
}

/** Basic information: name, contact, date of birth, gender, and marital status. */
export function BasicInformationCard({ formData, onChange }: Pick<IdentityCardsProps, "formData" | "onChange">) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
        <CardDescription>Personal details and contact information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" value={formData.fullName} onChange={(e) => onChange("fullName", e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" type="email" value={formData.email} onChange={(e) => onChange("email", e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input id="phoneNumber" value={formData.phoneNumber} onChange={(e) => onChange("phoneNumber", e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">Date of Birth</Label>
            <Input
              id="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => onChange("dateOfBirth", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select value={formData.gender} onValueChange={(value) => onChange("gender", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="maritalStatus">Marital Status</Label>
            <Select value={formData.maritalStatus} onValueChange={(value) => onChange("maritalStatus", value)}>
              <SelectTrigger>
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
        </div>
      </CardContent>
    </Card>
  )
}

/** KYC document uploads: passport photo and both sides of the national ID. */
export function KycDocumentsCard({ docs, docUploading, onDocUpload }: Pick<IdentityCardsProps, "docs" | "docUploading" | "onDocUpload">) {
  const common = { accept: "image/*,application/pdf", maxSize: 5, layout: "inline" as const }
  return (
    <Card id="kyc">
      <CardHeader>
        <CardTitle>KYC Documents</CardTitle>
        <CardDescription>
          Upload identification documents for verification. Drag and drop files or click to browse.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <FileUpload
          label="Passport Photo"
          description="Upload a clear passport-style photo (JPG, PNG, or PDF)"
          currentUrl={docs.passportPhoto}
          uploading={docUploading["passport_photo"]}
          onUpload={(file) => onDocUpload("passport_photo", file)}
          {...common}
        />
        <FileUpload
          label="National ID (Front)"
          description="Upload the front side of your national ID card"
          currentUrl={docs.nationalIdFront}
          uploading={docUploading["national_id_front"]}
          onUpload={(file) => onDocUpload("national_id_front", file)}
          {...common}
        />
        <FileUpload
          label="National ID (Back)"
          description="Upload the back side of your national ID card"
          currentUrl={docs.nationalIdBack}
          uploading={docUploading["national_id_back"]}
          onUpload={(file) => onDocUpload("national_id_back", file)}
          {...common}
        />
      </CardContent>
    </Card>
  )
}
