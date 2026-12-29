import type { GpsPoint, RepaymentFrequency } from "./types"

export interface LoanApplicationDraft {
  step: 1 | 2 | 3 | 4
  borrowerId: string
  firstName: string
  surname: string
  nationalId: string
  phone: string
  location: string
  businessPhotoUrl: string
  businessGps: GpsPoint | null
  productId: string
  principalKES: string
  tenureMonths: string
  frequency: RepaymentFrequency
  purpose: string
  collateralType: string
  collateralDescription: string
  collateralValueKES: string
  collateralPhotoUrl: string
  guarantorName: string
  guarantorPhone: string
  guarantorId: string
  guarantorRelationship: string
  updatedAt: string
}

const DRAFT_KEY = "sv_loan_app_draft_v1"

export const EMPTY_LOAN_DRAFT: LoanApplicationDraft = {
  step: 1,
  borrowerId: "",
  firstName: "",
  surname: "",
  nationalId: "",
  phone: "",
  location: "",
  businessPhotoUrl: "",
  businessGps: null,
  productId: "",
  principalKES: "",
  tenureMonths: "",
  frequency: "monthly",
  purpose: "",
  collateralType: "Business stock",
  collateralDescription: "",
  collateralValueKES: "",
  collateralPhotoUrl: "",
  guarantorName: "",
  guarantorPhone: "",
  guarantorId: "",
  guarantorRelationship: "Spouse / Relative",
  updatedAt: "",
}

export function loadLoanDraft(): LoanApplicationDraft | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<LoanApplicationDraft>
    return { ...EMPTY_LOAN_DRAFT, ...parsed }
  } catch {
    return null
  }
}

export function saveLoanDraft(draft: LoanApplicationDraft): void {
  if (typeof window === "undefined") return
  try {
    const toStore = { ...draft, updatedAt: new Date().toISOString() }
    // Strip large base64 images if storage quota is tight
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(toStore))
    } catch {
      const compact = { ...toStore, businessPhotoUrl: "", collateralPhotoUrl: "" }
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(compact))
    }
  } catch {
    // Ignore storage errors on restricted devices
  }
}

export function clearLoanDraft(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Ignore
  }
}

export function validateLoanStep(
  draft: LoanApplicationDraft,
  stepNum: 1 | 2 | 3,
  product?: {
    minAmountKES: number
    maxAmountKES: number
    minTenureMonths: number
    maxTenureMonths: number
  },
): string | null {
  if (stepNum === 1) {
    if (!draft.borrowerId) return "Select an existing borrower first."
    if (!draft.productId) return "Select a loan product to continue."
    return null
  }
  if (stepNum === 2) {
    const amount = Number(draft.principalKES)
    const tenure = Number(draft.tenureMonths)
    if (!amount || amount <= 0) return "Enter a valid principal amount."
    if (product && (amount < product.minAmountKES || amount > product.maxAmountKES)) {
      return `Amount must be between KES ${product.minAmountKES.toLocaleString("en-KE")} and KES ${product.maxAmountKES.toLocaleString("en-KE")}.`
    }
    if (!tenure || tenure < 1) return "Enter a valid loan tenure in months."
    if (product && (tenure < product.minTenureMonths || tenure > product.maxTenureMonths)) {
      return `Tenure must be between ${product.minTenureMonths} and ${product.maxTenureMonths} months.`
    }
    if (draft.purpose.trim().length < 3) return "Enter the purpose of the loan."
    return null
  }
  if (draft.collateralDescription.trim().length < 3) {
    return "Describe the security or collateral offered."
  }
  if (draft.guarantorName.trim().length < 2 || draft.guarantorPhone.trim().length < 9) {
    return "Provide guarantor name and phone number."
  }
  return null
}

