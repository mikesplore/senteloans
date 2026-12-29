import { getStore } from "./data"
import type {
  BorrowerRanking,
  BranchRanking,
  ManagerRanking,
  RankingPeriod,
} from "./types"

const PERIOD_MULTIPLIER: Record<RankingPeriod, number> = {
  month: 0.34,
  quarter: 0.72,
  ytd: 1,
}

export function computeManagerRankings(period: RankingPeriod = "ytd"): ManagerRanking[] {
  const store = getStore()
  const mult = PERIOD_MULTIPLIER[period]
  const managers = store.users.filter((u) => u.role === "loan_manager")

  const rows: ManagerRanking[] = managers.map((mgr) => {
    const branch = mgr.branchId ? store.branches.find((b) => b.id === mgr.branchId) : undefined
    const assignedBorrowers = store.users.filter(
      (u) => u.role === "borrower" && u.assignedManagerId === mgr.id,
    )
    const mgrLoans = store.loans.filter((l) => l.managerId === mgr.id)
    const disbursedLoans = mgrLoans.filter(
      (l) => l.status === "active" || l.status === "overdue" || l.status === "repaid",
    )

    const rawDisbursed = disbursedLoans.reduce((sum, l) => sum + l.principalKES, 0)
    const rawCollected = disbursedLoans.reduce((sum, l) => sum + l.amountRepaidKES, 0)
    const rawTotalPayable = disbursedLoans.reduce((sum, l) => sum + l.totalPayableKES, 0)
    const outstandingKES = disbursedLoans.reduce((sum, l) => sum + l.outstandingKES, 0)
    const overdueKES = disbursedLoans
      .filter((l) => l.status === "overdue" || l.overdueDays > 30)
      .reduce((sum, l) => sum + l.outstandingKES, 0)

    const disbursedKES = Math.round(rawDisbursed * mult)
    const collectedKES = Math.round(rawCollected * mult)
    const expectedDue = Math.max(1, rawTotalPayable * 0.56)
    const baseCollectionRate = Math.min(99.2, Math.max(48, (rawCollected / expectedDue) * 100))
    const collectionRatePct = Number(
      Math.min(99.4, Math.max(52, baseCollectionRate + (period === "month" ? 1.8 : period === "quarter" ? 0.6 : 0))).toFixed(1),
    )

    const par30Pct =
      outstandingKES > 0 ? Number(((overdueKES / outstandingKES) * 100).toFixed(1)) : 0

    const avgTurnaroundHours =
      mgrLoans.length > 0
        ? Number((mgrLoans.reduce((s, l) => s + l.turnaroundHours, 0) / mgrLoans.length).toFixed(1))
        : 24

    const baseTarget = mgr.monthlyTargetKES || 900000
    const scaledTarget = Math.round(
      period === "month" ? baseTarget : period === "quarter" ? baseTarget * 3 * 0.72 : baseTarget * 4.2,
    )
    const targetAttainmentPct = Number(
      Math.min(138, (collectedKES / Math.max(1, scaledTarget)) * 100).toFixed(1),
    )

    // Weighted composite score (out of 100):
    // 40% collection rate + 25% low PAR30 + 20% target attainment + 15% turnaround speed
    const parScore = Math.max(0, 100 - par30Pct * 2.2)
    const speedScore = Math.max(20, 100 - Math.max(0, avgTurnaroundHours - 6) * 2.6)
    const targetScore = Math.min(100, targetAttainmentPct)
    const compositeScore = Number(
      (collectionRatePct * 0.4 + parScore * 0.25 + targetScore * 0.2 + speedScore * 0.15).toFixed(1),
    )

    const trendDelta =
      par30Pct === 0 ? 4.2 : par30Pct < 10 ? 1.9 : par30Pct < 25 ? -0.8 : -2.4

    const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const monthlyCollections = months.map((label, idx) => {
      const wave = 0.72 + idx * 0.065 + (mgr.id.charCodeAt(mgr.id.length - 1) % 3) * 0.04
      return {
        label,
        amount: Math.round((rawCollected / 6) * wave),
      }
    })

    return {
      rank: 1,
      managerId: mgr.id,
      name: mgr.name,
      email: mgr.email,
      phone: mgr.phone,
      branchId: mgr.branchId,
      branchName: branch?.name || (mgr.branchId ? "Head Office" : "Unassigned Branch"),
      county: branch?.county || "Nairobi",
      avatarTone: mgr.avatarTone,
      activeBorrowers: assignedBorrowers.length,
      activeLoansCount: disbursedLoans.filter((l) => l.status !== "repaid").length,
      disbursedKES,
      collectedKES,
      outstandingKES,
      overdueKES,
      collectionRatePct,
      par30Pct,
      avgTurnaroundHours,
      monthlyTargetKES: scaledTarget,
      targetAttainmentPct,
      compositeScore,
      trendDelta,
      monthlyCollections,
    }
  })

  rows.sort((a, b) => b.compositeScore - a.compositeScore)
  return rows.map((row, index) => ({ ...row, rank: index + 1 }))
}

export function computeBorrowerRankings(): BorrowerRanking[] {
  const store = getStore()
  const borrowers = store.users.filter((u) => u.role === "borrower")

  const rows: BorrowerRanking[] = borrowers.map((b) => {
    const branch = b.branchId ? store.branches.find((br) => br.id === b.branchId) : undefined
    const manager = store.users.find((u) => u.id === b.assignedManagerId)
    const bLoans = store.loans.filter((l) => l.borrowerId === b.id && l.status !== "rejected")
    const totalBorrowedKES = bLoans.reduce((s, l) => s + l.principalKES, 0)
    const totalPayable = bLoans.reduce((s, l) => s + l.totalPayableKES, 0)
    const totalRepaidKES = bLoans.reduce((s, l) => s + l.amountRepaidKES, 0)
    const outstandingKES = bLoans.reduce((s, l) => s + l.outstandingKES, 0)
    const completedLoans = bLoans.filter((l) => l.status === "repaid").length
    const activeLoans = bLoans.filter((l) => l.status === "active" || l.status === "overdue").length
    const overdueDays = bLoans.reduce((max, l) => Math.max(max, l.overdueDays), 0)
    const repaymentRatePct =
      totalPayable > 0 ? Number(Math.min(100, (totalRepaidKES / totalPayable) * 100).toFixed(1)) : 100

    const rawScore =
      repaymentRatePct * 0.6 +
      Math.min(25, completedLoans * 12) +
      15 -
      Math.min(45, overdueDays * 1.1)
    const reliabilityScore = Number(Math.max(25, Math.min(99, rawScore)).toFixed(1))
    const tier: BorrowerRanking["tier"] =
      overdueDays > 15 || reliabilityScore < 60
        ? "Watch"
        : reliabilityScore >= 76
          ? "Prime"
          : "Strong"

    return {
      rank: 1,
      borrowerId: b.id,
      name: b.name,
      phone: b.phone,
      county: b.county || "Nairobi",
      branchName: branch?.name || (b.branchId ? "Head Office" : "Unassigned Branch"),
      managerName: manager?.name || "Unassigned",
      avatarTone: b.avatarTone,
      totalBorrowedKES,
      totalRepaidKES,
      outstandingKES,
      repaymentRatePct,
      completedLoans,
      activeLoans,
      overdueDays,
      reliabilityScore,
      tier,
    }
  })

  rows.sort((a, b) => b.reliabilityScore - a.reliabilityScore)
  return rows.map((row, idx) => ({ ...row, rank: idx + 1 }))
}

export function computeBranchRankings(period: RankingPeriod = "ytd"): BranchRanking[] {
  const store = getStore()
  const mult = PERIOD_MULTIPLIER[period]

  const rows: BranchRanking[] = store.branches.map((br) => {
    const managerCount = store.users.filter((u) => u.role === "loan_manager" && u.branchId === br.id).length
    const borrowerCount = store.users.filter((u) => u.role === "borrower" && u.branchId === br.id).length
    const bLoans = store.loans.filter(
      (l) => l.branchId === br.id && (l.status === "active" || l.status === "overdue" || l.status === "repaid"),
    )
    const rawDisbursed = bLoans.reduce((s, l) => s + l.principalKES, 0)
    const rawCollected = bLoans.reduce((s, l) => s + l.amountRepaidKES, 0)
    const rawPayable = bLoans.reduce((s, l) => s + l.totalPayableKES, 0)
    const outstandingKES = bLoans.reduce((s, l) => s + l.outstandingKES, 0)
    const overdueKES = bLoans
      .filter((l) => l.status === "overdue" || l.overdueDays > 30)
      .reduce((s, l) => s + l.outstandingKES, 0)

    const disbursedKES = Math.round(rawDisbursed * mult)
    const collectedKES = Math.round(rawCollected * mult)
    const collectionRatePct = Number(
      Math.min(99, Math.max(50, (rawCollected / Math.max(1, rawPayable * 0.56)) * 100)).toFixed(1),
    )
    const par30Pct = outstandingKES > 0 ? Number(((overdueKES / outstandingKES) * 100).toFixed(1)) : 0
    const scaledTarget = Math.round(
      period === "month" ? br.targetMonthlyKES : period === "quarter" ? br.targetMonthlyKES * 2.2 : br.targetMonthlyKES * 3.1,
    )
    const targetAttainmentPct = Number(
      Math.min(140, (collectedKES / Math.max(1, scaledTarget)) * 100).toFixed(1),
    )

    return {
      rank: 1,
      branchId: br.id,
      name: br.name,
      county: br.county,
      code: br.code,
      managerCount,
      borrowerCount,
      disbursedKES,
      collectedKES,
      outstandingKES,
      collectionRatePct,
      par30Pct,
      targetMonthlyKES: scaledTarget,
      targetAttainmentPct,
    }
  })

  rows.sort((a, b) => b.collectionRatePct - a.collectionRatePct)
  return rows.map((row, idx) => ({ ...row, rank: idx + 1 }))
}
