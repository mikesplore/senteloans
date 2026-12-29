export type UserRole = "admin" | "loan_manager" | "borrower"

export type LoanStatus = "pending" | "approved" | "active" | "overdue" | "repaid" | "rejected"

export type PaymentMethod = "M-Pesa" | "Bank Transfer" | "Cash"

export type TransactionType =
  | "loan_repayment"
  | "loan_disbursement"
  | "savings_deposit"
  | "savings_withdrawal"

export type TransactionStatus = "completed" | "pending" | "failed"

export type KycStatus = "verified" | "pending" | "unverified"

export type RankingPeriod = "month" | "quarter" | "ytd"

export type RepaymentFrequency = "weekly" | "monthly"

export interface GpsPoint {
  lat: number
  lng: number
  accuracyMeters?: number
  capturedAt: string
}

export interface Branch {
  id: string
  name: string
  county: string
  address: string
  code: string
  targetMonthlyKES: number
}

export interface User {
  id: string
  clientCode?: string
  name: string
  firstName?: string
  surname?: string
  email: string
  phone: string
  altPhones?: string[]
  passwordHash: string
  role: UserRole
  branchId: string | null
  nationalId?: string
  dateOfBirth?: string
  country?: string
  location?: string
  areaOfResidence?: string
  landmarkNote?: string
  gps?: GpsPoint
  county?: string
  occupation?: string
  businessName?: string
  businessLocation?: string
  businessPhotoUrl?: string
  employerName?: string
  hrContact?: string
  monthlyIncome?: number
  payslipUrl?: string
  registrationFeeKES?: number
  emergencyContactName?: string
  emergencyContactPhone?: string
  nextOfKinName?: string
  nextOfKinPhone?: string
  nextOfKinRelationship?: string
  nextOfKinPhotoUrl?: string
  nextOfKinIdFrontUrl?: string
  nextOfKinIdBackUrl?: string
  borrowerPhotoUrl?: string
  nationalIdAttachmentUrl?: string
  notes?: string
  hasPortalAccess?: boolean
  status: "active" | "suspended"
  kycStatus: KycStatus
  assignedManagerId?: string
  savingsBalance?: number
  sharesBalance?: number
  joinedAt: string
  monthlyTargetKES?: number
  avatarTone: string
}

export type PublicUser = Omit<User, "passwordHash">

export interface LoanProduct {
  id: string
  name: string
  category: string
  interestRateAnnual: number
  rateLabel?: string
  interestMethod?: "flat" | "reducing"
  minAmountKES: number
  maxAmountKES: number
  minTenureMonths: number
  maxTenureMonths: number
  termLabel?: string
  defaultTermValue?: number
  frequency?: RepaymentFrequency
  processingFeePct: number
  description: string
  active: boolean
}

export interface RepaymentInstallment {
  number: number
  dueDate: string
  principalKES: number
  interestKES: number
  totalKES: number
  paidKES: number
  status: "paid" | "due" | "overdue" | "upcoming"
  paidAt?: string
}

export interface LoanCollateral {
  type: string
  description: string
  estimatedValueKES?: number
  photoUrl?: string
}

export interface LoanGuarantor {
  name: string
  phone: string
  nationalId?: string
  relationship?: string
}

export interface Loan {
  id: string
  code: string
  borrowerId: string
  managerId: string
  branchId: string | null
  productId: string
  productName: string
  principalKES: number
  interestRateAnnual: number
  tenureMonths: number
  frequency?: RepaymentFrequency
  monthlyPaymentKES: number
  totalPayableKES: number
  amountRepaidKES: number
  outstandingKES: number
  purpose: string
  businessPhotoUrl?: string
  businessGps?: GpsPoint
  collateral?: LoanCollateral
  guarantor?: LoanGuarantor
  status: LoanStatus
  appliedAt: string
  decidedAt?: string
  disbursedAt?: string
  nextDueDate?: string
  overdueDays: number
  turnaroundHours: number
  decisionNote?: string
  schedule: RepaymentInstallment[]
}

export interface Transaction {
  id: string
  reference: string
  mpesaReceipt?: string
  loanId?: string
  loanCode?: string
  borrowerId: string
  borrowerName: string
  managerId?: string
  branchId: string | null
  type: TransactionType
  method: PaymentMethod
  amountKES: number
  phone?: string
  status: TransactionStatus
  createdAt: string
  note: string
}

export interface AuditEntry {
  id: string
  actorId: string
  actorName: string
  actorRole: UserRole
  action: string
  target: string
  detail: string
  createdAt: string
}

export interface ManagerRanking {
  rank: number
  managerId: string
  name: string
  email: string
  phone: string
  branchId: string | null
  branchName: string
  county: string
  avatarTone: string
  activeBorrowers: number
  activeLoansCount: number
  disbursedKES: number
  collectedKES: number
  outstandingKES: number
  overdueKES: number
  collectionRatePct: number
  par30Pct: number
  avgTurnaroundHours: number
  monthlyTargetKES: number
  targetAttainmentPct: number
  compositeScore: number
  trendDelta: number
  monthlyCollections: Array<{ label: string; amount: number }>
}

export interface BorrowerRanking {
  rank: number
  borrowerId: string
  name: string
  phone: string
  county: string
  branchName: string
  managerName: string
  avatarTone: string
  totalBorrowedKES: number
  totalRepaidKES: number
  outstandingKES: number
  repaymentRatePct: number
  completedLoans: number
  activeLoans: number
  overdueDays: number
  reliabilityScore: number
  tier: "Prime" | "Strong" | "Watch"
}

export interface BranchRanking {
  rank: number
  branchId: string
  name: string
  county: string
  code: string
  managerCount: number
  borrowerCount: number
  disbursedKES: number
  collectedKES: number
  outstandingKES: number
  collectionRatePct: number
  par30Pct: number
  targetMonthlyKES: number
  targetAttainmentPct: number
}

export interface SessionPayload {
  userId: string
  email: string
  name: string
  role: UserRole
  branchId: string | null
  exp: number
}
