import { isModuleEnabled } from "./config"

export interface Client {
  id: string
  clientNumber: string // Previously memberNumber
  fullName: string
  dateOfBirth: string
  gender: "Male" | "Female" | "Other"
  maritalStatus: "Single" | "Married" | "Divorced" | "Widowed"
  clientType: "Individual" | "Group" | "Corporate" // Previously memberType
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
  numberOfShares?: number
  shareValue?: number
  totalShareValue?: number
}

export interface Loan {
  id: string
  applicationId: string
  clientId: string // Previously memberId
  clientName: string // Previously memberName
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
  collateral?: string
}

export interface SavingsAccount {
  id: string
  clientId: string // Previously memberId
  clientName: string // Previously memberName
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
  clientId: string // Previously memberId
  clientName: string // Previously memberName
  type: "Deposit" | "Withdrawal" | "Loan Disbursement" | "Loan Repayment"
  amount: number
  mode: "Cash" | "Mobile Money" | "Bank Transfer"
  date: string
  description: string
  balance: number
}

export const mockClients: Client[] = [
  {
    id: "1",
    clientNumber: "SL001",
    fullName: "Sarah Nakamya",
    dateOfBirth: "1985-03-15",
    gender: "Female",
    maritalStatus: "Married",
    clientType: "Individual",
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
    ...(isModuleEnabled("shares") && {
      numberOfShares: 15,
      shareValue: 50000,
      totalShareValue: 750000,
    }),
  },
  {
    id: "2",
    clientNumber: "SL002",
    fullName: "David Ssemakula",
    dateOfBirth: "1978-11-22",
    gender: "Male",
    maritalStatus: "Single",
    clientType: "Individual",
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
    ...(isModuleEnabled("shares") && {
      numberOfShares: 10,
      shareValue: 50000,
      totalShareValue: 500000,
    }),
  },
  {
    id: "3",
    clientNumber: "SL003",
    fullName: "Grace Namugga",
    dateOfBirth: "1990-07-08",
    gender: "Female",
    maritalStatus: "Divorced",
    clientType: "Individual",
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
    ...(isModuleEnabled("shares") && {
      numberOfShares: 20,
      shareValue: 50000,
      totalShareValue: 1000000,
    }),
  },
  {
    id: "4",
    clientNumber: "SL004",
    fullName: "Robert Kiwanuka",
    dateOfBirth: "1965-12-03",
    gender: "Male",
    maritalStatus: "Widowed",
    clientType: "Individual",
    phoneNumber: "+256704567890",
    nationalId: "CM45678901234567",
    status: "Active",
    kycStatus: "Verified",
    joinDate: "2023-04-12",
    district: "Kampala",
    village: "Bugolobi",
    occupation: "Civil Servant",
    monthlyIncome: 1500000,
    loanOfficer: "Samuel Kato",
    nextOfKinName: "Alice Kiwanuka",
    nextOfKinRelationship: "Daughter",
    nextOfKinPhone: "+256704567891",
    passportPhoto: "/passport-photo-of-robert-kiwanuka.png",
    nationalIdFront: "/uganda-national-id-front-cm4567890123456.png",
    nationalIdBack: "/uganda-national-id-back.png",
    ...(isModuleEnabled("shares") && {
      numberOfShares: 25,
      shareValue: 50000,
      totalShareValue: 1250000,
    }),
  },
  {
    id: "5",
    clientNumber: "SL005",
    fullName: "Kampala Women's Group",
    dateOfBirth: "2020-01-01",
    gender: "Other",
    maritalStatus: "Single",
    clientType: "Group",
    phoneNumber: "+256705678901",
    email: "info@kampalawomensgroup.org",
    nationalId: "GR56789012345678",
    status: "Active",
    kycStatus: "Verified",
    joinDate: "2023-05-20",
    district: "Kampala",
    village: "Wandegeya",
    occupation: "Group Business",
    monthlyIncome: 2500000,
    loanOfficer: "Annet Mukasa",
    nextOfKinName: "Margaret Namusoke",
    nextOfKinRelationship: "Group Leader",
    nextOfKinPhone: "+256705678902",
    passportPhoto: "/passport-photo-of-kampala-womens-group.png",
    nationalIdFront: "/uganda-national-id-front-gr5678901234567.png",
    nationalIdBack: "/uganda-national-id-back.png",
    ...(isModuleEnabled("shares") && {
      numberOfShares: 50,
      shareValue: 50000,
      totalShareValue: 2500000,
    }),
  },
  {
    id: "6",
    clientNumber: "SL006",
    fullName: "Patricia Nabirye",
    dateOfBirth: "1992-09-14",
    gender: "Female",
    maritalStatus: "Single",
    clientType: "Individual",
    phoneNumber: "+256706789012",
    email: "patricia.nabirye@email.com",
    nationalId: "CM67890123456789",
    status: "Dormant",
    kycStatus: "Verified",
    joinDate: "2023-06-08",
    district: "Jinja",
    village: "Bugembe",
    occupation: "Healthcare Worker",
    monthlyIncome: 900000,
    loanOfficer: "Samuel Kato",
    nextOfKinName: "Joseph Nabirye",
    nextOfKinRelationship: "Father",
    nextOfKinPhone: "+256706789013",
    passportPhoto: "/passport-photo-of-patricia-nabirye.png",
    nationalIdFront: "/uganda-national-id-front-cm6789012345678.png",
    nationalIdBack: "/uganda-national-id-back.png",
    ...(isModuleEnabled("shares") && {
      numberOfShares: 12,
      shareValue: 50000,
      totalShareValue: 600000,
    }),
  },
]

export type Member = Client
export const mockMembers = mockClients

export const mockLoans: Loan[] = [
  {
    id: "1",
    applicationId: "LA001",
    clientId: "1",
    clientName: "Sarah Nakamya",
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
    clientId: "2",
    clientName: "David Ssemakula",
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
    clientId: "3",
    clientName: "Grace Namugga",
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
    collateral: "Motorcycle - UBD 123A",
  },
]

export const mockSavingsAccounts: SavingsAccount[] = [
  {
    id: "1",
    clientId: "1",
    clientName: "Sarah Nakamya",
    accountNumber: "SA001",
    accountType: "Voluntary",
    availableBalance: 850000,
    totalBalance: 850000,
    status: "Active",
    openDate: "2023-01-15",
  },
  {
    id: "2",
    clientId: "2",
    clientName: "David Ssemakula",
    accountNumber: "SA002",
    accountType: "Fixed",
    availableBalance: 1200000,
    totalBalance: 1200000,
    status: "Active",
    openDate: "2023-02-20",
  },
  {
    id: "3",
    clientId: "3",
    clientName: "Grace Namugga",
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
    clientId: "1",
    clientName: "Sarah Nakamya",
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
    clientId: "1",
    clientName: "Sarah Nakamya",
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
    clientId: "2",
    clientName: "David Ssemakula",
    type: "Deposit",
    amount: 150000,
    mode: "Bank Transfer",
    date: "2023-12-18",
    description: "Harvest proceeds deposit",
    balance: 1200000,
  },
]

export const mockDashboardStats = {
  totalClients: 159, // Previously totalMembers
  activeClients: 144, // Previously activeMembers
  ...(isModuleEnabled("savings") && {
    totalSavingsPortfolio: 45600000,
  }),
  totalLoanPortfolio: 78900000,
  outstandingLoans: 23400000,
  nplRatio: 8.5,
  monthlyCollectionEfficiency: 92.3,
  newClientsThisMonth: 15, // Previously newMembersThisMonth
  loansApprovedThisMonth: 8,
  totalTransactionsThisMonth: 234,
}

export const mockDashboardStatsLegacy = {
  totalMembers: mockDashboardStats.totalClients,
  activeMembers: mockDashboardStats.activeClients,
  newMembersThisMonth: mockDashboardStats.newClientsThisMonth,
  ...mockDashboardStats,
}
