import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { EditFormData, EditFormField } from "./edit-form"

/** Location, occupation, and monthly income. */
export function LocationCard({
  formData,
  onChange,
}: {
  formData: EditFormData
  onChange: (field: EditFormField, value: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Location & Occupation</CardTitle>
        <CardDescription>Address and employment information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={formData.location} onChange={(e) => onChange("location", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="occupation">Occupation</Label>
            <Input id="occupation" value={formData.occupation} onChange={(e) => onChange("occupation", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="monthlyIncome">Monthly Income (KES)</Label>
            <Input
              id="monthlyIncome"
              value={formData.monthlyIncome}
              onChange={(e) => onChange("monthlyIncome", e.target.value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/** Next of kin contact details. */
export function EmergencyContactCard({
  formData,
  onChange,
}: {
  formData: EditFormData
  onChange: (field: EditFormField, value: string) => void
}) {
  return (
    <Card id="nok">
      <CardHeader>
        <CardTitle>Emergency Contact</CardTitle>
        <CardDescription>Next of kin information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="nextOfKin">Next of Kin</Label>
            <Input id="nextOfKin" value={formData.nextOfKin} onChange={(e) => onChange("nextOfKin", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nextOfKinPhone">Next of Kin Phone</Label>
            <Input
              id="nextOfKinPhone"
              value={formData.nextOfKinPhone}
              onChange={(e) => onChange("nextOfKinPhone", e.target.value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
