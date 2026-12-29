/** Client record as returned by /api/institution/clients/[id]. */
export interface EditClientRecord {
  full_name?: string | null
  email?: string | null
  phone_number?: string | null
  date_of_birth?: string | null
  gender?: string | null
  marital_status?: string | null
  village?: string | null
  district?: string | null
  occupation?: string | null
  monthly_income?: number | null
  next_of_kin_name?: string | null
  next_of_kin_relationship?: string | null
  next_of_kin_phone?: string | null
  status?: string | null
  kyc_status?: string | null
  loan_officer?: string | null
  notes?: string | null
  mobile_money_provider?: string | null
  mobile_money_number?: string | null
  bank_name?: string | null
  bank_account_number?: string | null
  bank_account_name?: string | null
  bank_branch?: string | null
  passport_photo?: string | null
  national_id_front?: string | null
  national_id_back?: string | null
}

export interface EditFormData {
  fullName: string
  email: string
  phoneNumber: string
  dateOfBirth: string
  gender: string
  maritalStatus: string
  location: string
  occupation: string
  monthlyIncome: string
  nextOfKin: string
  nextOfKinRelationship: string
  nextOfKinPhone: string
  status: string
  kycStatus: string
  loanOfficer: string
  notes: string
  mobileMoneyProvider: string
  mobileMoneyNumber: string
  bankName: string
  bankAccountNumber: string
  bankAccountName: string
  bankBranch: string
  sharesToBuy: string
}

export type EditFormField = keyof EditFormData

export interface EditDocs {
  passportPhoto: string
  nationalIdFront: string
  nationalIdBack: string
}

export type KycDocType = "passport_photo" | "national_id_front" | "national_id_back"

export const EMPTY_EDIT_FORM: EditFormData = {
  fullName: "",
  email: "",
  phoneNumber: "",
  dateOfBirth: "",
  gender: "",
  maritalStatus: "",
  location: "",
  occupation: "",
  monthlyIncome: "",
  nextOfKin: "",
  nextOfKinRelationship: "",
  nextOfKinPhone: "",
  status: "",
  kycStatus: "",
  loanOfficer: "",
  notes: "",
  mobileMoneyProvider: "",
  mobileMoneyNumber: "",
  bankName: "",
  bankAccountNumber: "",
  bankAccountName: "",
  bankBranch: "",
  sharesToBuy: "",
}

export function toEditForm(client: EditClientRecord): EditFormData {
  return {
    fullName: client.full_name || "",
    email: client.email || "",
    phoneNumber: client.phone_number || "",
    dateOfBirth: client.date_of_birth || "",
    gender: client.gender || "",
    maritalStatus: client.marital_status || "",
    location: [client.village, client.district].filter(Boolean).join(", "),
    occupation: client.occupation || "",
    monthlyIncome: (client.monthly_income ?? "").toString(),
    nextOfKin: client.next_of_kin_name || "",
    nextOfKinRelationship: client.next_of_kin_relationship || "",
    nextOfKinPhone: client.next_of_kin_phone || "",
    status: client.status || "",
    kycStatus: client.kyc_status || "",
    loanOfficer: client.loan_officer || "",
    notes: client.notes || "",
    mobileMoneyProvider: client.mobile_money_provider || "",
    mobileMoneyNumber: client.mobile_money_number || "",
    bankName: client.bank_name || "",
    bankAccountNumber: client.bank_account_number || "",
    bankAccountName: client.bank_account_name || "",
    bankBranch: client.bank_branch || "",
    sharesToBuy: "",
  }
}

export function toEditDocs(client: EditClientRecord): EditDocs {
  return {
    passportPhoto: client.passport_photo || "",
    nationalIdFront: client.national_id_front || "",
    nationalIdBack: client.national_id_back || "",
  }
}

/** Builds the PATCH body. Empty payout fields are omitted so they are not overwritten with blanks. */
export function buildClientPayload(formData: EditFormData, email: string, phone: string) {
  return {
    fullName: formData.fullName,
    email,
    phoneNumber: phone,
    dateOfBirth: formData.dateOfBirth,
    gender: formData.gender,
    maritalStatus: formData.maritalStatus,
    location: formData.location,
    occupation: formData.occupation,
    monthlyIncome: formData.monthlyIncome ? Number(formData.monthlyIncome) : undefined,
    nextOfKin: formData.nextOfKin,
    nextOfKinRelationship: formData.nextOfKin ? formData.nextOfKinRelationship : undefined,
    nextOfKinPhone: formData.nextOfKinPhone,
    notes: formData.notes,
    status: formData.status,
    kycStatus: formData.kycStatus,
    loanOfficer: formData.loanOfficer,
    mobileMoneyProvider: formData.mobileMoneyProvider || undefined,
    mobileMoneyNumber: formData.mobileMoneyNumber || undefined,
    bankName: formData.bankName || undefined,
    bankAccountNumber: formData.bankAccountNumber || undefined,
    bankAccountName: formData.bankAccountName || undefined,
    bankBranch: formData.bankBranch || undefined,
  }
}

export interface ShareRow {
  number_of_shares?: number
  share_value?: number
  total_value?: number
}

/** Client-side validation. Returns an error message, or null when the form is valid. */
export function validateEditForm(formData: EditFormData, email: string, phone: string): string | null {
  if (!formData.fullName.trim()) return "Full Name is required"
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address"
  if (!phone) return "Phone Number is required"
  if (formData.monthlyIncome && Number.isNaN(Number(formData.monthlyIncome))) return "Monthly Income must be a number"
  return null
}
