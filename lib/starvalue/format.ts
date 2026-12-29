import type { RepaymentInstallment } from "./types"

export function formatKES(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return `KES ${safe.toLocaleString("en-KE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function formatKESCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  if (Math.abs(safe) >= 1_000_000) {
    return `KES ${(safe / 1_000_000).toFixed(2)}M`
  }
  if (Math.abs(safe) >= 1_000) {
    return `KES ${(safe / 1_000).toFixed(1)}K`
  }
  return `KES ${Math.round(safe).toLocaleString("en-KE")}`
}

export function normalizeMpesaPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "")
  let normalized = digits
  if (digits.startsWith("0") && digits.length === 10) {
    normalized = `254${digits.slice(1)}`
  } else if (digits.startsWith("7") && digits.length === 9) {
    normalized = `254${digits}`
  } else if (digits.startsWith("1") && digits.length === 9) {
    normalized = `254${digits}`
  }
  if (!/^254[71]\d{8}$/.test(normalized)) {
    return null
  }
  return normalized
}

export function formatPhoneDisplay(phone: string): string {
  const norm = normalizeMpesaPhone(phone)
  if (!norm) return phone
  return `+${norm.slice(0, 3)} ${norm.slice(3, 6)} ${norm.slice(6, 9)} ${norm.slice(9)}`
}

export function formatLocalPhone(phone: string): string {
  const norm = normalizeMpesaPhone(phone)
  if (!norm) return phone
  return `0${norm.slice(3)}`
}

export function maskNationalId(id?: string | null): string {
  if (!id || !id.trim()) return "No ID"
  const clean = id.trim()
  if (clean.length <= 4) return clean
  return `${"*".repeat(Math.min(4, clean.length - 4))}${clean.slice(-4)}`
}

export function formatWhatsAppUrl(phone: string, text?: string): string {
  const norm = normalizeMpesaPhone(phone) || phone.replace(/\D/g, "")
  const base = `https://wa.me/${norm}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

export function formatDateShort(dateIso?: string): string {
  if (!dateIso) return "N/A"
  const d = new Date(dateIso)
  if (Number.isNaN(d.getTime())) return "N/A"
  return d.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatDateTime(dateIso?: string): string {
  if (!dateIso) return "N/A"
  const d = new Date(dateIso)
  if (Number.isNaN(d.getTime())) return "N/A"
  return d.toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function getTimeGreeting(date = new Date()): string {
  const h = date.getHours()
  if (h < 12) return "Good morning"
  if (h < 17) return "Good afternoon"
  return "Good evening"
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("")
}

export function calculateMonthlyPayment(
  principalKES: number,
  annualRatePct: number,
  tenureMonths: number,
): { monthlyKES: number; totalKES: number; totalInterestKES: number } {
  const p = Math.max(0, principalKES)
  const n = Math.max(1, Math.round(tenureMonths))
  const r = Math.max(0, annualRatePct) / 100 / 12
  if (r === 0) {
    const monthly = Math.round(p / n)
    return { monthlyKES: monthly, totalKES: monthly * n, totalInterestKES: 0 }
  }
  const monthly = Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
  const total = monthly * n
  return {
    monthlyKES: monthly,
    totalKES: total,
    totalInterestKES: Math.max(0, total - p),
  }
}

export function buildRepaymentSchedule(
  principalKES: number,
  annualRatePct: number,
  tenureMonths: number,
  startDateIso: string,
  amountPaidSoFar = 0,
  overdueDays = 0,
): RepaymentInstallment[] {
  const { monthlyKES } = calculateMonthlyPayment(principalKES, annualRatePct, tenureMonths)
  const r = Math.max(0, annualRatePct) / 100 / 12
  let remainingPrincipal = principalKES
  let remainingCredit = Math.max(0, amountPaidSoFar)
  const start = new Date(startDateIso)
  const now = new Date()
  const rows: RepaymentInstallment[] = []

  for (let i = 1; i <= tenureMonths; i++) {
    const due = new Date(start)
    due.setMonth(due.getMonth() + i)
    const interest = Math.round(remainingPrincipal * r)
    const principal =
      i === tenureMonths
        ? Math.max(0, Math.round(remainingPrincipal))
        : Math.max(0, Math.min(remainingPrincipal, monthlyKES - interest))
    const total = i === tenureMonths ? principal + interest : monthlyKES
    remainingPrincipal = Math.max(0, remainingPrincipal - principal)

    let paidKES = 0
    let status: RepaymentInstallment["status"] = "upcoming"
    if (remainingCredit >= total) {
      paidKES = total
      remainingCredit -= total
      status = "paid"
    } else if (remainingCredit > 0) {
      paidKES = Math.round(remainingCredit)
      remainingCredit = 0
      status = due < now || overdueDays > 0 ? "overdue" : "due"
    } else if (due < now) {
      status = "overdue"
    } else if (due.getTime() - now.getTime() <= 35 * 24 * 60 * 60 * 1000) {
      status = "due"
    }

    rows.push({
      number: i,
      dueDate: due.toISOString(),
      principalKES: principal,
      interestKES: interest,
      totalKES: total,
      paidKES,
      status,
      paidAt: status === "paid" ? new Date(due.getTime() - 2 * 24 * 3600 * 1000).toISOString() : undefined,
    })
  }
  return rows
}

export function generateMpesaReceipt(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let body = ""
  for (let i = 0; i < 8; i++) {
    body += chars[Math.floor(Math.random() * chars.length)]
  }
  return `SK${body}`
}

export const KENYAN_COUNTIES = [
  "Nairobi",
  "Mombasa",
  "Kisumu",
  "Nakuru",
  "Uasin Gishu",
  "Kiambu",
  "Machakos",
  "Nyeri",
  "Kajiado",
  "Kilifi",
  "Kakamega",
  "Meru",
] as const

export function getRoleLabel(role: string): string {
  if (role === "admin") return "Admin"
  if (role === "loan_manager") return "Loan Officer"
  return "Borrower"
}

export function getRoleScopeLabel(role: string): string {
  if (role === "admin") return "Company-wide owner across all branches"
  if (role === "loan_manager") return "Field staff managing assigned borrowers and loans"
  return "Phone-contactable borrower profile"
}

export function getRoleHomePath(role: string): string {
  if (role === "admin") return "/admin"
  if (role === "loan_manager") return "/manager"
  return "/borrower"
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: "Pending Review",
    approved: "Approved",
    active: "Active",
    overdue: "Overdue",
    repaid: "Repaid",
    rejected: "Declined",
    completed: "Completed",
    failed: "Failed",
    reversed: "Reversed",
    reversal: "Reversal",
    verified: "Verified",
    unverified: "Action Needed",
  }
  return map[status] || status
}
