export interface ApiClient {
  id: string
  client_number: string
  full_name: string
  supabase_user_id?: string | null
  date_of_birth: string
  gender: string
  marital_status: string
  client_type: string
  phone_number: string
  email: string | null
  national_id: string | null
  district: string | null
  village: string | null
  occupation: string | null
  monthly_income: number | null
  loan_officer: string | null
  notes?: string | null
  next_of_kin_name: string | null
  next_of_kin_relationship: string | null
  next_of_kin_phone: string | null
  passport_photo: string | null
  national_id_front: string | null
  national_id_back: string | null
  kyc_status: string
  status: string
  join_date: string
  number_of_shares: number | null
  share_value: number | null
  total_share_value: number | null
  mobile_money_provider?: string | null
  mobile_money_number?: string | null
  bank_name?: string | null
  bank_account_number?: string | null
  bank_account_name?: string | null
  bank_branch?: string | null
}

/** UI view model for a client profile. Mock-only document slots stay null until wired. */
export interface ClientProfileView {
  id: string
  clientNumber: string
  fullName: string
  supabaseUserId: string | null
  dateOfBirth: string
  gender: string
  maritalStatus: string
  clientType: string
  phoneNumber: string
  email: string
  nationalId: string
  district: string
  village: string
  occupation: string
  monthlyIncome: number
  loanOfficer: string
  notes: string
  nextOfKinName: string
  nextOfKinRelationship: string
  nextOfKinPhone: string
  passportPhoto: string
  nationalIdFront: string
  nationalIdBack: string
  kycStatus: string
  status: string
  joinDate: string
  numberOfShares: number
  shareValue: number
  totalShareValue: number
  mobileMoneyProvider: string
  mobileMoneyNumber: string
  bankName: string
  bankAccountNumber: string
  bankAccountName: string
  bankBranch: string
  carLogbook: string | null
  landTitle: string | null
  bankStatement: string | null
  employmentLetter: string | null
}

export function mapApiClient(client: ApiClient): ClientProfileView {
  return {
    id: client.id,
    clientNumber: client.client_number,
    fullName: client.full_name,
    supabaseUserId: client.supabase_user_id || null,
    dateOfBirth: client.date_of_birth,
    gender: client.gender,
    maritalStatus: client.marital_status,
    clientType: client.client_type,
    phoneNumber: client.phone_number,
    email: client.email || "",
    nationalId: client.national_id || "",
    district: client.district || "",
    village: client.village || "",
    occupation: client.occupation || "",
    monthlyIncome: client.monthly_income || 0,
    loanOfficer: client.loan_officer || "",
    notes: client.notes || "",
    nextOfKinName: client.next_of_kin_name || "",
    nextOfKinRelationship: client.next_of_kin_relationship || "",
    nextOfKinPhone: client.next_of_kin_phone || "",
    passportPhoto: client.passport_photo || "",
    nationalIdFront: client.national_id_front || "",
    nationalIdBack: client.national_id_back || "",
    kycStatus: client.kyc_status,
    status: client.status,
    joinDate: client.join_date,
    numberOfShares: client.number_of_shares || 0,
    shareValue: client.share_value || 0,
    totalShareValue: client.total_share_value || 0,
    mobileMoneyProvider: client.mobile_money_provider || "",
    mobileMoneyNumber: client.mobile_money_number || "",
    bankName: client.bank_name || "",
    bankAccountNumber: client.bank_account_number || "",
    bankAccountName: client.bank_account_name || "",
    bankBranch: client.bank_branch || "",
    carLogbook: null,
    landTitle: null,
    bankStatement: null,
    employmentLetter: null,
  }
}
