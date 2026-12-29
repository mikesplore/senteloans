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

import { seedBranches } from "./seed/branches"
import { seedBorrowerUsers } from "./seed/borrowers"
import { seedLoans } from "./seed/loans"
import { seedProducts } from "./seed/products"
import { seedStaffUsers } from "./seed/staff"
import { seedTransactions } from "./seed/transactions"
import { daysAgo } from "./seed/time"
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


function createSeedStore(): StarValueStore {
  const branches = seedBranches()
  const defaultPassHash = seedHash("StarValue@2026")
  const users: User[] = [...seedStaffUsers(defaultPassHash), ...seedBorrowerUsers(defaultPassHash)]
  const products = seedProducts()
  const loans = seedLoans(users, products)
  const transactions = seedTransactions()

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
