export interface Member {
  id: string
  memberNumber: string
  fullName: string
  phoneNumber: string
  email?: string
  nationalId: string
  status: "Active" | "Dormant" | "Closed"
  kycStatus: "Pending" | "Verified" | "Rejected"
  joinDate: string
  district: string
  village: string
  occupation: string
  monthlyIncome: number
  loanOfficer: string
  nextOfKinName: string
  nextOfKinRelationship: string
  nextOfKinPhone: string
  passportPhoto: string
  nationalIdFront: string
  nationalIdBack: string
}

export interface Loan {
  id: string
  applicationId: string
  memberId: string
  memberName: string
  loanProduct: string
  principalAmount: number
  interestRate: number
  tenure: number // months
  status: "Applied" | "Approved" | "Disbursed" | "Rejected" | "Closed" | "Defaulted"
  applicationDate: string
  disbursementDate?: string
  outstandingBalance: number
  nextPaymentDate?: string
  overdueDays: number
  purpose: string
}

export interface SavingsAccount {
  id: string
  memberId: string
  memberName: string
  accountNumber: string
  accountType: "Voluntary" | "Fixed" | "Shares"
  availableBalance: number
  totalBalance: number
  status: "Active" | "Dormant" | "Closed"
  openDate: string
}

export interface Transaction {
  id: string
  accountId: string
  memberId: string
  memberName: string
  type: "Deposit" | "Withdrawal" | "Loan Disbursement" | "Loan Repayment"
  amount: number
  mode: "Cash" | "Mobile Money" | "Bank Transfer"
  date: string
  description: string
  balance: number
}

// Mock data
export const mockMembers: Member[] = [
  {
    id: "1",
    memberNumber: "SL001",
    fullName: "Sarah Nakamya",
    phoneNumber: "+256701234567",
    email: "sarah.nakamya@email.com",
    nationalId: "CM12345678901234",
    status: "Active",
    kycStatus: "Verified",
    joinDate: "2023-01-15",
    district: "Kampala",
    village: "Ntinda",
    occupation: "Teacher",
    monthlyIncome: 800000,
    loanOfficer: "Annet Mukasa",
    nextOfKinName: "John Nakamya",
    nextOfKinRelationship: "Spouse",
    nextOfKinPhone: "+256701234568",
    passportPhoto: "/passport-photo-of-sarah-nakamya.png",
    nationalIdFront: "/uganda-national-id-front-cm1234567890123.png",
    nationalIdBack: "/uganda-national-id-back.png",
  },
  {
    id: "2",
    memberNumber: "SL002",
    fullName: "David Ssemakula",
    phoneNumber: "+256702345678",
    nationalId: "CM23456789012345",
    status: "Active",
    kycStatus: "Verified",
    joinDate: "2023-02-20",
    district: "Wakiso",
    village: "Kira",
    occupation: "Farmer",
    monthlyIncome: 500000,
    loanOfficer: "Annet Mukasa",
    nextOfKinName: "Mary Ssemakula",
    nextOfKinRelationship: "Mother",
    nextOfKinPhone: "+256702345679",
    passportPhoto: "/passport-photo-of-james-mukasa.png",
    nationalIdFront: "/uganda-national-id-front-cm2345678901234.png",
    nationalIdBack: "/uganda-national-id-back.png",
  },
  {
    id: "3",
    memberNumber: "SL003",
    fullName: "Grace Namugga",
    phoneNumber: "+256703456789",
    email: "grace.namugga@email.com",
    nationalId: "CM34567890123456",
    status: "Active",
    kycStatus: "Pending",
    joinDate: "2023-03-10",
    district: "Mukono",
    village: "Seeta",
    occupation: "Small Business Owner",
    monthlyIncome: 1200000,
    loanOfficer: "Samuel Kato",
    nextOfKinName: "Peter Namugga",
    nextOfKinRelationship: "Brother",
    nextOfKinPhone: "+256703456790",
    passportPhoto: "/passport-photo-of-grace-namugga.png",
    nationalIdFront: "/uganda-national-id-front-cm3456789012345.png",
    nationalIdBack: "/uganda-national-id-back.png",
  },
]

export const mockLoans: Loan[] = [
  {
    id: "1",
    applicationId: "LA001",
    memberId: "1",
    memberName: "Sarah Nakamya",
    loanProduct: "Personal Loan",
    principalAmount: 2000000,
    interestRate: 15,
    tenure: 12,
    status: "Disbursed",
    applicationDate: "2023-06-01",
    disbursementDate: "2023-06-05",
    outstandingBalance: 1500000,
    nextPaymentDate: "2024-01-05",
    overdueDays: 0,
    purpose: "Business expansion",
  },
  {
    id: "2",
    applicationId: "LA002",
    memberId: "2",
    memberName: "David Ssemakula",
    loanProduct: "Agricultural Loan",
    principalAmount: 1500000,
    interestRate: 12,
    tenure: 18,
    status: "Applied",
    applicationDate: "2023-12-15",
    outstandingBalance: 1500000,
    overdueDays: 0,
    purpose: "Farm equipment purchase",
  },
  {
    id: "3",
    applicationId: "LA003",
    memberId: "3",
    memberName: "Grace Namugga",
    loanProduct: "Emergency Loan",
    principalAmount: 500000,
    interestRate: 18,
    tenure: 6,
    status: "Defaulted",
    applicationDate: "2023-08-01",
    disbursementDate: "2023-08-03",
    outstandingBalance: 450000,
    nextPaymentDate: "2023-12-03",
    overdueDays: 45,
    purpose: "Medical emergency",
  },
]

export const mockSavingsAccounts: SavingsAccount[] = [
  {
    id: "1",
    memberId: "1",
    memberName: "Sarah Nakamya",
    accountNumber: "SA001",
    accountType: "Voluntary",
    availableBalance: 850000,
    totalBalance: 850000,
    status: "Active",
    openDate: "2023-01-15",
  },
  {
    id: "2",
    memberId: "2",
    memberName: "David Ssemakula",
    accountNumber: "SA002",
    accountType: "Fixed",
    availableBalance: 1200000,
    totalBalance: 1200000,
    status: "Active",
    openDate: "2023-02-20",
  },
  {
    id: "3",
    memberId: "3",
    memberName: "Grace Namugga",
    accountNumber: "SA003",
    accountType: "Shares",
    availableBalance: 300000,
    totalBalance: 300000,
    status: "Active",
    openDate: "2023-03-10",
  },
]

export const mockTransactions: Transaction[] = [
  {
    id: "1",
    accountId: "1",
    memberId: "1",
    memberName: "Sarah Nakamya",
    type: "Deposit",
    amount: 100000,
    mode: "Mobile Money",
    date: "2023-12-20",
    description: "Monthly savings deposit",
    balance: 850000,
  },
  {
    id: "2",
    accountId: "1",
    memberId: "1",
    memberName: "Sarah Nakamya",
    type: "Loan Repayment",
    amount: 200000,
    mode: "Cash",
    date: "2023-12-15",
    description: "Loan repayment - LA001",
    balance: 750000,
  },
  {
    id: "3",
    accountId: "2",
    memberId: "2",
    memberName: "David Ssemakula",
    type: "Deposit",
    amount: 150000,
    mode: "Bank Transfer",
    date: "2023-12-18",
    description: "Harvest proceeds deposit",
    balance: 1200000,
  },
]

// Dashboard statistics
export const mockDashboardStats = {
  totalMembers: 156,
  activeMembers: 142,
  totalSavingsPortfolio: 45600000,
  totalLoanPortfolio: 78900000,
  outstandingLoans: 23400000,
  nplRatio: 8.5, // Non-performing loans ratio
  monthlyCollectionEfficiency: 92.3,
  newMembersThisMonth: 12,
  loansApprovedThisMonth: 8,
  totalTransactionsThisMonth: 234,
}
