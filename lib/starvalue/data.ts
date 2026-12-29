import crypto from "crypto"
import type {
  AuditEntry,
  Branch,
  Loan,
  LoanProduct,
  PublicUser,
  Transaction,
  User,
  UserRole,
} from "./types"
import { buildRepaymentSchedule, calculateMonthlyPayment, generateMpesaReceipt } from "./format"

const PASSWORD_SALT = "sv-kenya-static-seed-salt-v1"

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(12).toString("hex")
  const derived = crypto.scryptSync(password, salt, 32).toString("hex")
  return `${salt}:${derived}`
}

function seedHash(password: string): string {
  const derived = crypto.scryptSync(password, PASSWORD_SALT, 32).toString("hex")
  return `${PASSWORD_SALT}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":")
  if (!salt || !keyHex) return false
  const derived = crypto.scryptSync(password, salt, 32)
  const expected = Buffer.from(keyHex, "hex")
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _pw, ...pub } = user
  return pub
}

interface StarValueStore {
  branches: Branch[]
  users: User[]
  products: LoanProduct[]
  loans: Loan[]
  transactions: Transaction[]
  audits: AuditEntry[]
  sequence: number
}

declare global {
  // eslint-disable-next-line no-var
  var __starValueStore: StarValueStore | undefined
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

function createSeedStore(): StarValueStore {
  const branches: Branch[] = [
    {
      id: "br-nrb",
      name: "Westlands HQ",
      county: "Nairobi",
      address: "Delta Corner, Waiyaki Way, Westlands",
      code: "NRB-01",
      targetMonthlyKES: 2400000,
    },
    {
      id: "br-msa",
      name: "Mombasa CBD",
      county: "Mombasa",
      address: "Moi Avenue, Mombasa Island",
      code: "MSA-02",
      targetMonthlyKES: 1500000,
    },
    {
      id: "br-ksm",
      name: "Kisumu Milimani",
      county: "Kisumu",
      address: "Oginga Odinga Street, Kisumu",
      code: "KSM-03",
      targetMonthlyKES: 1200000,
    },
    {
      id: "br-nkr",
      name: "Nakuru Central",
      county: "Nakuru",
      address: "Kenyatta Avenue, Nakuru",
      code: "NKR-04",
      targetMonthlyKES: 1100000,
    },
    {
      id: "br-eld",
      name: "Eldoret Town",
      county: "Uasin Gishu",
      address: "Uganda Road, Eldoret",
      code: "ELD-05",
      targetMonthlyKES: 950000,
    },
  ]

  const defaultPassHash = seedHash("StarValue@2026")

  const users: User[] = [
    // Admin
    {
      id: "usr-admin-1",
      name: "Grace Wanjiku",
      email: "admin@starvalue.co.ke",
      phone: "+254711200100",
      passwordHash: defaultPassHash,
      role: "admin",
      branchId: "br-nrb",
      nationalId: "24901122",
      county: "Nairobi",
      occupation: "Managing Director",
      status: "active",
      kycStatus: "verified",
      joinedAt: daysAgo(620),
      avatarTone: "bg-[#0B1F3A] text-amber-300",
    },
    // Loan Officers
    {
      id: "usr-mgr-1",
      name: "Brian Kamau",
      email: "manager@starvalue.co.ke",
      phone: "+254722104512",
      passwordHash: defaultPassHash,
      role: "loan_manager",
      branchId: "br-nrb",
      nationalId: "30451298",
      county: "Nairobi",
      occupation: "Senior Loan Officer",
      status: "active",
      kycStatus: "verified",
      joinedAt: daysAgo(490),
      monthlyTargetKES: 1200000,
      avatarTone: "bg-emerald-700 text-white",
    },
    {
      id: "usr-mgr-2",
      name: "Amina Hassan",
      email: "amina.hassan@starvalue.co.ke",
      phone: "+254723889012",
      passwordHash: defaultPassHash,
      role: "loan_manager",
      branchId: "br-msa",
      nationalId: "31209874",
      county: "Mombasa",
      occupation: "Regional Loan Officer",
      status: "active",
      kycStatus: "verified",
      joinedAt: daysAgo(430),
      monthlyTargetKES: 1050000,
      avatarTone: "bg-amber-700 text-white",
    },
    {
      id: "usr-mgr-3",
      name: "Kevin Ochieng",
      email: "kevin.ochieng@starvalue.co.ke",
      phone: "+254710443980",
      passwordHash: defaultPassHash,
      role: "loan_manager",
      branchId: "br-ksm",
      nationalId: "32891044",
      county: "Kisumu",
      occupation: "Loan Officer",
      status: "active",
      kycStatus: "verified",
      joinedAt: daysAgo(370),
      monthlyTargetKES: 900000,
      avatarTone: "bg-sky-700 text-white",
    },
    {
      id: "usr-mgr-4",
      name: "Faith Chebet",
      email: "faith.chebet@starvalue.co.ke",
      phone: "+254728551230",
      passwordHash: defaultPassHash,
      role: "loan_manager",
      branchId: "br-nkr",
      nationalId: "33901245",
      county: "Nakuru",
      occupation: "Loan Officer",
      status: "active",
      kycStatus: "verified",
      joinedAt: daysAgo(310),
      monthlyTargetKES: 850000,
      avatarTone: "bg-indigo-700 text-white",
    },
    {
      id: "usr-mgr-5",
      name: "Dennis Kiprop",
      email: "dennis.kiprop@starvalue.co.ke",
      phone: "+254719660411",
      passwordHash: defaultPassHash,
      role: "loan_manager",
      branchId: "br-eld",
      nationalId: "34112209",
      county: "Uasin Gishu",
      occupation: "Loan Officer",
      status: "active",
      kycStatus: "verified",
      joinedAt: daysAgo(260),
      monthlyTargetKES: 800000,
      avatarTone: "bg-slate-700 text-white",
    },
    // Borrowers
    {
      id: "usr-bor-1",
      clientCode: "12594",
      name: "Peter Mwangi",
      firstName: "Peter",
      surname: "Mwangi",
      email: "borrower@starvalue.co.ke",
      phone: "+254712345678",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-nrb",
      nationalId: "29883412",
      country: "Kenya",
      location: "Gikomba",
      areaOfResidence: "Eastleigh",
      businessName: "Mwangi Hardware Shop",
      businessLocation: "Gikomba Market",
      county: "Nairobi",
      occupation: "Hardware Shop Owner",
      monthlyIncome: 115000,
      nextOfKinName: "Grace Mwangi",
      nextOfKinPhone: "+254722901122",
      nextOfKinRelationship: "Spouse",
      gps: { lat: -1.2841, lng: 36.8473, accuracyMeters: 12, capturedAt: daysAgo(40) },
      hasPortalAccess: true,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-1",
      savingsBalance: 84500,
      sharesBalance: 45000,
      joinedAt: daysAgo(320),
      avatarTone: "bg-[#0E4D45] text-white",
    },
    {
      id: "usr-bor-2",
      clientCode: "12595",
      name: "Mary Njeri",
      firstName: "Mary",
      surname: "Njeri",
      email: "mary.njeri@example.co.ke",
      phone: "+254720112233",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-nrb",
      nationalId: "28771234",
      country: "Kenya",
      location: "Westlands",
      areaOfResidence: "Kangemi",
      businessName: "Njeri Apparel Boutique",
      businessLocation: "Westlands Arcade",
      county: "Kiambu",
      occupation: "Boutique Proprietor",
      monthlyIncome: 92000,
      nextOfKinName: "John Njeri",
      nextOfKinPhone: "+254721445599",
      nextOfKinRelationship: "Brother",
      hasPortalAccess: false,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-1",
      savingsBalance: 62000,
      sharesBalance: 30000,
      joinedAt: daysAgo(285),
      avatarTone: "bg-emerald-800 text-white",
    },
    {
      id: "usr-bor-3",
      name: "Samuel Mutua",
      email: "samuel.mutua@example.co.ke",
      phone: "+254714998877",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-nrb",
      nationalId: "31902344",
      county: "Machakos",
      occupation: "Logistics Operator",
      monthlyIncome: 140000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-1",
      savingsBalance: 112000,
      sharesBalance: 55000,
      joinedAt: daysAgo(240),
      avatarTone: "bg-slate-800 text-white",
    },
    {
      id: "usr-bor-4",
      name: "Fatuma Ali",
      email: "fatuma.ali@example.co.ke",
      phone: "+254725334455",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-msa",
      nationalId: "27654321",
      county: "Mombasa",
      occupation: "Wholesale Trader",
      monthlyIncome: 130000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-2",
      savingsBalance: 98000,
      sharesBalance: 40000,
      joinedAt: daysAgo(305),
      avatarTone: "bg-amber-800 text-white",
    },
    {
      id: "usr-bor-5",
      name: "Hassan Omar",
      email: "hassan.omar@example.co.ke",
      phone: "+254733556677",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-msa",
      nationalId: "30554421",
      county: "Kilifi",
      occupation: "Tour Van Operator",
      monthlyIncome: 88000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-2",
      savingsBalance: 43000,
      sharesBalance: 22000,
      joinedAt: daysAgo(210),
      avatarTone: "bg-teal-800 text-white",
    },
    {
      id: "usr-bor-6",
      name: "Beatrice Otieno",
      email: "beatrice.otieno@example.co.ke",
      phone: "+254718223344",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-ksm",
      nationalId: "32119087",
      county: "Kisumu",
      occupation: "Agro-Dealer",
      monthlyIncome: 78000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-3",
      savingsBalance: 51000,
      sharesBalance: 25000,
      joinedAt: daysAgo(270),
      avatarTone: "bg-sky-800 text-white",
    },
    {
      id: "usr-bor-7",
      name: "George Onyango",
      email: "george.onyango@example.co.ke",
      phone: "+254716889900",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-ksm",
      nationalId: "33445511",
      county: "Kisumu",
      occupation: "Pharmacy Technician",
      monthlyIncome: 68000,
      status: "active",
      kycStatus: "pending",
      assignedManagerId: "usr-mgr-3",
      savingsBalance: 28000,
      sharesBalance: 12000,
      joinedAt: daysAgo(155),
      avatarTone: "bg-cyan-800 text-white",
    },
    {
      id: "usr-bor-8",
      name: "Joyce Wambui",
      email: "joyce.wambui@example.co.ke",
      phone: "+254729445566",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-nkr",
      nationalId: "26890123",
      county: "Nakuru",
      occupation: "Dairy Farmer",
      monthlyIncome: 102000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-4",
      savingsBalance: 74000,
      sharesBalance: 35000,
      joinedAt: daysAgo(290),
      avatarTone: "bg-indigo-800 text-white",
    },
    {
      id: "usr-bor-9",
      name: "Daniel Kiptoo",
      email: "daniel.kiptoo@example.co.ke",
      phone: "+254724778899",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-nkr",
      nationalId: "34556677",
      county: "Nakuru",
      occupation: "Motorbike Mechanic",
      monthlyIncome: 52000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-4",
      savingsBalance: 19500,
      sharesBalance: 10000,
      joinedAt: daysAgo(170),
      avatarTone: "bg-slate-700 text-white",
    },
    {
      id: "usr-bor-10",
      name: "Mercy Cherono",
      email: "mercy.cherono@example.co.ke",
      phone: "+254721665544",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-eld",
      nationalId: "35001122",
      county: "Uasin Gishu",
      occupation: "Maize Aggregator",
      monthlyIncome: 95000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-5",
      savingsBalance: 39000,
      sharesBalance: 18000,
      joinedAt: daysAgo(200),
      avatarTone: "bg-stone-700 text-white",
    },
    {
      id: "usr-bor-11",
      name: "Joseph Ruto",
      email: "joseph.ruto@example.co.ke",
      phone: "+254705221199",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-eld",
      nationalId: "33098765",
      county: "Uasin Gishu",
      occupation: "Civil Contractor",
      monthlyIncome: 118000,
      status: "active",
      kycStatus: "pending",
      assignedManagerId: "usr-mgr-5",
      savingsBalance: 22000,
      sharesBalance: 15000,
      joinedAt: daysAgo(125),
      avatarTone: "bg-zinc-700 text-white",
    },
    {
      id: "usr-bor-12",
      name: "Esther Muthoni",
      email: "esther.muthoni@example.co.ke",
      phone: "+254701332244",
      passwordHash: defaultPassHash,
      role: "borrower",
      branchId: "br-nrb",
      nationalId: "29448811",
      county: "Nyeri",
      occupation: "Coffee Cooperative Member",
      monthlyIncome: 84000,
      status: "active",
      kycStatus: "verified",
      assignedManagerId: "usr-mgr-1",
      savingsBalance: 67500,
      sharesBalance: 32000,
      joinedAt: daysAgo(220),
      avatarTone: "bg-emerald-900 text-white",
    },
  ]

  const products: LoanProduct[] = [
    {
      id: "prd-biashara",
      name: "Biashara Boost",
      category: "SME Working Capital",
      interestRateAnnual: 16,
      rateLabel: "16% p.a. reducing",
      interestMethod: "reducing",
      minAmountKES: 20000,
      maxAmountKES: 1000000,
      minTenureMonths: 3,
      maxTenureMonths: 24,
      termLabel: "3 to 24 months",
      defaultTermValue: 12,
      frequency: "monthly",
      processingFeePct: 2,
      description: "Fast working capital for registered Kenyan traders, shops, and service businesses.",
      active: true,
    },
    {
      id: "prd-kilimo",
      name: "Kilimo Flex",
      category: "Agribusiness",
      interestRateAnnual: 13.5,
      rateLabel: "13.5% p.a. reducing",
      interestMethod: "reducing",
      minAmountKES: 15000,
      maxAmountKES: 600000,
      minTenureMonths: 4,
      maxTenureMonths: 18,
      termLabel: "4 to 18 months",
      defaultTermValue: 10,
      frequency: "monthly",
      processingFeePct: 1.5,
      description: "Seasonal input and dairy financing with flexible harvest-aligned repayments.",
      active: true,
    },
    {
      id: "prd-salary",
      name: "Salary Advance",
      category: "Personal",
      interestRateAnnual: 18,
      rateLabel: "18% p.a. reducing",
      interestMethod: "reducing",
      minAmountKES: 10000,
      maxAmountKES: 450000,
      minTenureMonths: 2,
      maxTenureMonths: 12,
      termLabel: "2 to 12 months",
      defaultTermValue: 6,
      frequency: "monthly",
      processingFeePct: 2.5,
      description: "Quick liquidity for salaried professionals and cooperative members via M-Pesa.",
      active: true,
    },
    {
      id: "prd-emergency",
      name: "Revolving Credit",
      category: "Instant M-Pesa",
      interestRateAnnual: 20,
      rateLabel: "6.67% Flat",
      interestMethod: "flat",
      minAmountKES: 2000,
      maxAmountKES: 150000,
      minTenureMonths: 1,
      maxTenureMonths: 6,
      termLabel: "8 weeks / 1 to 6 months",
      defaultTermValue: 2,
      frequency: "weekly",
      processingFeePct: 3,
      description: "Fast revolving credit disbursed directly to M-Pesa for micro-traders and urgent needs.",
      active: true,
    },
  ]

  function makeLoan(params: {
    id: string
    code: string
    borrowerId: string
    productId: string
    principalKES: number
    tenureMonths: number
    purpose: string
    status: Loan["status"]
    appliedDaysAgo: number
    repaidRatio: number
    overdueDays?: number
    turnaroundHours?: number
    decisionNote?: string
  }): Loan {
    const borrower = users.find((u) => u.id === params.borrowerId)!
    const product = products.find((p) => p.id === params.productId)!
    const calc = calculateMonthlyPayment(params.principalKES, product.interestRateAnnual, params.tenureMonths)
    const appliedAt = daysAgo(params.appliedDaysAgo)
    const decidedAt =
      params.status !== "pending" ? daysAgo(Math.max(1, params.appliedDaysAgo - 1)) : undefined
    const disbursedAt =
      params.status === "active" || params.status === "overdue" || params.status === "repaid"
        ? daysAgo(Math.max(1, params.appliedDaysAgo - 2))
        : undefined
    const amountRepaidKES =
      params.status === "repaid"
        ? calc.totalKES
        : params.status === "pending" || params.status === "approved" || params.status === "rejected"
          ? 0
          : Math.round(calc.totalKES * params.repaidRatio)
    const outstandingKES =
      params.status === "rejected" || params.status === "repaid"
        ? 0
        : Math.max(0, calc.totalKES - amountRepaidKES)
    const schedule = buildRepaymentSchedule(
      params.principalKES,
      product.interestRateAnnual,
      params.tenureMonths,
      disbursedAt || appliedAt,
      amountRepaidKES,
      params.overdueDays || 0,
    )
    const nextInst = schedule.find((s) => s.status === "overdue" || s.status === "due" || s.status === "upcoming")

    return {
      id: params.id,
      code: params.code,
      borrowerId: borrower.id,
      managerId: borrower.assignedManagerId || "usr-mgr-1",
      branchId: borrower.branchId,
      productId: product.id,
      productName: product.name,
      principalKES: params.principalKES,
      interestRateAnnual: product.interestRateAnnual,
      tenureMonths: params.tenureMonths,
      monthlyPaymentKES: calc.monthlyKES,
      totalPayableKES: calc.totalKES,
      amountRepaidKES,
      outstandingKES,
      purpose: params.purpose,
      status: params.status,
      appliedAt,
      decidedAt,
      disbursedAt,
      nextDueDate: params.status === "active" || params.status === "overdue" ? nextInst?.dueDate : undefined,
      overdueDays: params.overdueDays || 0,
      turnaroundHours: params.turnaroundHours ?? 18,
      decisionNote: params.decisionNote,
      schedule,
    }
  }

  const loans: Loan[] = [
    // Brian Kamau (usr-mgr-1, Nairobi) - Top performer
    makeLoan({
      id: "ln-101",
      code: "SV-2026-101",
      borrowerId: "usr-bor-1",
      productId: "prd-biashara",
      principalKES: 250000,
      tenureMonths: 12,
      purpose: "Restock electrical fittings and plumbing supplies at Gikomba outlet",
      status: "active",
      appliedDaysAgo: 125,
      repaidRatio: 0.42,
      turnaroundHours: 8,
    }),
    makeLoan({
      id: "ln-102",
      code: "SV-2026-102",
      borrowerId: "usr-bor-1",
      productId: "prd-emergency",
      principalKES: 45000,
      tenureMonths: 3,
      purpose: "Short-term supplier clearance deposit",
      status: "repaid",
      appliedDaysAgo: 210,
      repaidRatio: 1,
      turnaroundHours: 5,
    }),
    makeLoan({
      id: "ln-103",
      code: "SV-2026-103",
      borrowerId: "usr-bor-2",
      productId: "prd-biashara",
      principalKES: 180000,
      tenureMonths: 9,
      purpose: "Expand retail apparel inventory for Q1 season",
      status: "active",
      appliedDaysAgo: 95,
      repaidRatio: 0.56,
      turnaroundHours: 9,
    }),
    makeLoan({
      id: "ln-104",
      code: "SV-2026-104",
      borrowerId: "usr-bor-3",
      productId: "prd-biashara",
      principalKES: 480000,
      tenureMonths: 12,
      purpose: "Second delivery van maintenance and insurance",
      status: "active",
      appliedDaysAgo: 140,
      repaidRatio: 0.62,
      turnaroundHours: 11,
    }),
    makeLoan({
      id: "ln-105",
      code: "SV-2026-105",
      borrowerId: "usr-bor-12",
      productId: "prd-kilimo",
      principalKES: 220000,
      tenureMonths: 12,
      purpose: "Coffee pulping equipment upgrade",
      status: "repaid",
      appliedDaysAgo: 180,
      repaidRatio: 1,
      turnaroundHours: 7,
    }),
    makeLoan({
      id: "ln-106",
      code: "SV-2026-106",
      borrowerId: "usr-bor-2",
      productId: "prd-salary",
      principalKES: 90000,
      tenureMonths: 6,
      purpose: "School fees & store shelving renovation",
      status: "pending",
      appliedDaysAgo: 1,
      repaidRatio: 0,
      turnaroundHours: 6,
    }),
    // Amina Hassan (usr-mgr-2, Mombasa) - Strong #2
    makeLoan({
      id: "ln-201",
      code: "SV-2026-201",
      borrowerId: "usr-bor-4",
      productId: "prd-biashara",
      principalKES: 420000,
      tenureMonths: 12,
      purpose: "Bulk dry-goods procurement from Mombasa port",
      status: "active",
      appliedDaysAgo: 130,
      repaidRatio: 0.58,
      turnaroundHours: 12,
    }),
    makeLoan({
      id: "ln-202",
      code: "SV-2026-202",
      borrowerId: "usr-bor-4",
      productId: "prd-emergency",
      principalKES: 80000,
      tenureMonths: 4,
      purpose: "Express cargo clearance",
      status: "repaid",
      appliedDaysAgo: 190,
      repaidRatio: 1,
      turnaroundHours: 9,
    }),
    makeLoan({
      id: "ln-203",
      code: "SV-2026-203",
      borrowerId: "usr-bor-5",
      productId: "prd-biashara",
      principalKES: 260000,
      tenureMonths: 12,
      purpose: "Coastal shuttle AC refurbishment",
      status: "active",
      appliedDaysAgo: 110,
      repaidRatio: 0.41,
      turnaroundHours: 14,
    }),
    makeLoan({
      id: "ln-204",
      code: "SV-2026-204",
      borrowerId: "usr-bor-5",
      productId: "prd-emergency",
      principalKES: 65000,
      tenureMonths: 4,
      purpose: "Urgent tyre replacement",
      status: "approved",
      appliedDaysAgo: 3,
      repaidRatio: 0,
      turnaroundHours: 11,
      decisionNote: "Verified logbook and M-Pesa statement.",
    }),
    // Kevin Ochieng (usr-mgr-3, Kisumu)
    makeLoan({
      id: "ln-301",
      code: "SV-2026-301",
      borrowerId: "usr-bor-6",
      productId: "prd-kilimo",
      principalKES: 210000,
      tenureMonths: 10,
      purpose: "Certified seeds and fertilizer bulk stock",
      status: "active",
      appliedDaysAgo: 115,
      repaidRatio: 0.49,
      turnaroundHours: 19,
    }),
    makeLoan({
      id: "ln-302",
      code: "SV-2026-302",
      borrowerId: "usr-bor-7",
      productId: "prd-salary",
      principalKES: 140000,
      tenureMonths: 8,
      purpose: "Medical lab certification and relocation",
      status: "overdue",
      appliedDaysAgo: 155,
      repaidRatio: 0.24,
      overdueDays: 38,
      turnaroundHours: 24,
    }),
    makeLoan({
      id: "ln-303",
      code: "SV-2026-303",
      borrowerId: "usr-bor-6",
      productId: "prd-emergency",
      principalKES: 50000,
      tenureMonths: 3,
      purpose: "Warehouse roof repair",
      status: "pending",
      appliedDaysAgo: 2,
      repaidRatio: 0,
      turnaroundHours: 16,
    }),
    // Faith Chebet (usr-mgr-4, Nakuru)
    makeLoan({
      id: "ln-401",
      code: "SV-2026-401",
      borrowerId: "usr-bor-8",
      productId: "prd-kilimo",
      principalKES: 350000,
      tenureMonths: 12,
      purpose: "Dairy cooling tank & two Friesian heifers",
      status: "active",
      appliedDaysAgo: 135,
      repaidRatio: 0.52,
      turnaroundHours: 15,
    }),
    makeLoan({
      id: "ln-402",
      code: "SV-2026-402",
      borrowerId: "usr-bor-9",
      productId: "prd-biashara",
      principalKES: 125000,
      tenureMonths: 9,
      purpose: "Spare parts stock for boda-boda garage",
      status: "active",
      appliedDaysAgo: 90,
      repaidRatio: 0.34,
      turnaroundHours: 21,
    }),
    makeLoan({
      id: "ln-403",
      code: "SV-2026-403",
      borrowerId: "usr-bor-8",
      productId: "prd-emergency",
      principalKES: 60000,
      tenureMonths: 3,
      purpose: "Emergency veterinary supplies",
      status: "repaid",
      appliedDaysAgo: 205,
      repaidRatio: 1,
      turnaroundHours: 10,
    }),
    // Dennis Kiprop (usr-mgr-5, Eldoret)
    makeLoan({
      id: "ln-501",
      code: "SV-2026-501",
      borrowerId: "usr-bor-10",
      productId: "prd-kilimo",
      principalKES: 290000,
      tenureMonths: 12,
      purpose: "Maize moisture meter and storage sacks",
      status: "active",
      appliedDaysAgo: 120,
      repaidRatio: 0.32,
      turnaroundHours: 29,
    }),
    makeLoan({
      id: "ln-502",
      code: "SV-2026-502",
      borrowerId: "usr-bor-11",
      productId: "prd-biashara",
      principalKES: 240000,
      tenureMonths: 10,
      purpose: "Site materials bridge financing",
      status: "overdue",
      appliedDaysAgo: 160,
      repaidRatio: 0.18,
      overdueDays: 46,
      turnaroundHours: 36,
    }),
    makeLoan({
      id: "ln-503",
      code: "SV-2026-503",
      borrowerId: "usr-bor-10",
      productId: "prd-salary",
      principalKES: 110000,
      tenureMonths: 6,
      purpose: "Equipment transport deposit",
      status: "pending",
      appliedDaysAgo: 2,
      repaidRatio: 0,
      turnaroundHours: 22,
    }),
  ]

  const transactions: Transaction[] = [
    {
      id: "tx-1",
      reference: "TX-2026-0911",
      mpesaReceipt: "SK8H2M9Q4T",
      loanId: "ln-101",
      loanCode: "SV-2026-101",
      borrowerId: "usr-bor-1",
      borrowerName: "Peter Mwangi",
      managerId: "usr-mgr-1",
      branchId: "br-nrb",
      type: "loan_repayment",
      method: "M-Pesa",
      amountKES: 22680,
      phone: "+254712345678",
      status: "completed",
      createdAt: daysAgo(2),
      note: "M-Pesa STK Push · Installment #4",
    },
    {
      id: "tx-2",
      reference: "TX-2026-0910",
      mpesaReceipt: "SK7K9P3W2X",
      loanId: "ln-201",
      loanCode: "SV-2026-201",
      borrowerId: "usr-bor-4",
      borrowerName: "Fatuma Ali",
      managerId: "usr-mgr-2",
      branchId: "br-msa",
      type: "loan_repayment",
      method: "M-Pesa",
      amountKES: 38100,
      phone: "+254725334455",
      status: "completed",
      createdAt: daysAgo(3),
      note: "M-Pesa STK Push · Monthly repayment",
    },
    {
      id: "tx-3",
      reference: "TX-2026-0909",
      mpesaReceipt: "SK6J4L8N1Z",
      loanId: "ln-104",
      loanCode: "SV-2026-104",
      borrowerId: "usr-bor-3",
      borrowerName: "Samuel Mutua",
      managerId: "usr-mgr-1",
      branchId: "br-nrb",
      type: "loan_repayment",
      method: "M-Pesa",
      amountKES: 43550,
      phone: "+254714998877",
      status: "completed",
      createdAt: daysAgo(4),
      note: "M-Pesa Paybill 247247",
    },
    {
      id: "tx-4",
      reference: "TX-2026-0908",
      mpesaReceipt: "SK5V3R2D9B",
      loanId: "ln-401",
      loanCode: "SV-2026-401",
      borrowerId: "usr-bor-8",
      borrowerName: "Joyce Wambui",
      managerId: "usr-mgr-4",
      branchId: "br-nkr",
      type: "loan_repayment",
      method: "M-Pesa",
      amountKES: 31320,
      phone: "+254729445566",
      status: "completed",
      createdAt: daysAgo(6),
      note: "M-Pesa STK Push · Kilimo Flex",
    },
    {
      id: "tx-5",
      reference: "TX-2026-0907",
      mpesaReceipt: generateMpesaReceipt(),
      borrowerId: "usr-bor-1",
      borrowerName: "Peter Mwangi",
      managerId: "usr-mgr-1",
      branchId: "br-nrb",
      type: "savings_deposit",
      method: "M-Pesa",
      amountKES: 15000,
      phone: "+254712345678",
      status: "completed",
      createdAt: daysAgo(9),
      note: "Monthly SACCO savings deposit",
    },
    {
      id: "tx-6",
      reference: "TX-2026-0906",
      mpesaReceipt: "SK4B6T1Y8M",
      loanId: "ln-301",
      loanCode: "SV-2026-301",
      borrowerId: "usr-bor-6",
      borrowerName: "Beatrice Otieno",
      managerId: "usr-mgr-3",
      branchId: "br-ksm",
      type: "loan_repayment",
      method: "M-Pesa",
      amountKES: 22300,
      phone: "+254718223344",
      status: "completed",
      createdAt: daysAgo(11),
      note: "M-Pesa STK Push · Installment #3",
    },
    {
      id: "tx-7",
      reference: "TX-2026-0905",
      mpesaReceipt: "SK3N8F5C2P",
      loanId: "ln-101",
      loanCode: "SV-2026-101",
      borrowerId: "usr-bor-1",
      borrowerName: "Peter Mwangi",
      managerId: "usr-mgr-1",
      branchId: "br-nrb",
      type: "loan_repayment",
      method: "M-Pesa",
      amountKES: 22680,
      phone: "+254712345678",
      status: "completed",
      createdAt: daysAgo(32),
      note: "M-Pesa STK Push · Installment #3",
    },
    {
      id: "tx-8",
      reference: "TX-2026-0904",
      mpesaReceipt: "SK2Q1X9H4W",
      loanId: "ln-101",
      loanCode: "SV-2026-101",
      borrowerId: "usr-bor-1",
      borrowerName: "Peter Mwangi",
      managerId: "usr-mgr-1",
      branchId: "br-nrb",
      type: "loan_disbursement",
      method: "M-Pesa",
      amountKES: 250000,
      phone: "+254712345678",
      status: "completed",
      createdAt: daysAgo(123),
      note: "M-Pesa B2C Loan Disbursement",
    },
  ]

  const audits: AuditEntry[] = [
    {
      id: "aud-1",
      actorId: "usr-mgr-2",
      actorName: "Amina Hassan",
      actorRole: "loan_manager",
      action: "Approved Loan",
      target: "SV-2026-204",
      detail: "Approved KES 65,000 Emergency Quick Cash for Hassan Omar.",
      createdAt: daysAgo(2),
    },
    {
      id: "aud-2",
      actorId: "usr-bor-1",
      actorName: "Peter Mwangi",
      actorRole: "borrower",
      action: "M-Pesa Repayment",
      target: "SV-2026-101",
      detail: "Paid KES 22,680 via Daraja STK Push (Receipt SK8H2M9Q4T).",
      createdAt: daysAgo(2),
    },
    {
      id: "aud-3",
      actorId: "usr-admin-1",
      actorName: "Grace Wanjiku",
      actorRole: "admin",
      action: "Updated Monthly Target",
      target: "Westlands HQ",
      detail: "Set branch monthly target to KES 2,400,000 for Q4.",
      createdAt: daysAgo(5),
    },
    {
      id: "aud-4",
      actorId: "usr-mgr-1",
      actorName: "Brian Kamau",
      actorRole: "loan_manager",
      action: "Verified KYC",
      target: "Esther Muthoni",
      detail: "Approved Kenyan National ID and M-Pesa statement.",
      createdAt: daysAgo(8),
    },
  ]

  return {
    branches,
    users,
    products,
    loans,
    transactions,
    audits,
    sequence: 600,
  }
}

export function getStore(): StarValueStore {
  if (!globalThis.__starValueStore) {
    globalThis.__starValueStore = createSeedStore()
  }
  return globalThis.__starValueStore
}

export function nextId(prefix: string): string {
  const store = getStore()
  store.sequence += 1
  return `${prefix}-${store.sequence}`
}

export function addAudit(entry: Omit<AuditEntry, "id" | "createdAt">): AuditEntry {
  const store = getStore()
  const record: AuditEntry = {
    ...entry,
    id: nextId("aud"),
    createdAt: new Date().toISOString(),
  }
  store.audits.unshift(record)
  return record
}

export function findUserByEmail(email: string): User | undefined {
  const norm = email.trim().toLowerCase()
  return getStore().users.find((u) => u.email.toLowerCase() === norm)
}

export function findUserById(id: string): User | undefined {
  return getStore().users.find((u) => u.id === id)
}

export function listUsersByRole(role: UserRole): User[] {
  return getStore().users.filter((u) => u.role === role)
}

export function getBranchName(branchId?: string | null): string {
  if (!branchId) return "Unassigned Branch"
  return getStore().branches.find((b) => b.id === branchId)?.name || "Head Office"
}
