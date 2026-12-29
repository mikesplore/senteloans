import { NextResponse, type NextRequest } from "next/server"
import { requireApiRole } from "@/lib/starvalue/auth"
import { getBranchName, getStore } from "@/lib/starvalue/data"
import { computeBranchRankings, computeManagerRankings } from "@/lib/starvalue/rankings"

export async function GET(req: NextRequest) {
  const gate = await requireApiRole(["admin", "loan_manager", "borrower"], req)
  if (gate.errorResponse) return gate.errorResponse
  const user = gate.auth.user
  const store = getStore()
  const scope = req.nextUrl.searchParams.get("scope")

  if (user.role === "admin" && scope !== "desk") {
    const activeLoans = store.loans.filter(
      (l) => l.status === "active" || l.status === "overdue" || l.status === "repaid",
    )
    const totalDisbursedKES = activeLoans.reduce((s, l) => s + l.principalKES, 0)
    const totalCollectedKES = activeLoans.reduce((s, l) => s + l.amountRepaidKES, 0)
    const outstandingKES = activeLoans.reduce((s, l) => s + l.outstandingKES, 0)
    const overdueKES = activeLoans
      .filter((l) => l.status === "overdue" || l.overdueDays > 30)
      .reduce((s, l) => s + l.outstandingKES, 0)
    const totalPayable = activeLoans.reduce((s, l) => s + l.totalPayableKES, 0)
    const collectionRatePct = Number(
      Math.min(99, Math.max(50, (totalCollectedKES / Math.max(1, totalPayable * 0.56)) * 100)).toFixed(1),
    )
    const par30Pct =
      outstandingKES > 0 ? Number(((overdueKES / outstandingKES) * 100).toFixed(1)) : 0

    const managers = computeManagerRankings("month")
    const branches = computeBranchRankings("month")
    const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const monthlyTrend = months.map((label, idx) => ({
      label,
      disbursed: Math.round((totalDisbursedKES / 6) * (0.78 + idx * 0.08)),
      collected: Math.round((totalCollectedKES / 6) * (0.72 + idx * 0.095)),
    }))

    const pendingLoans = store.loans
      .filter((l) => l.status === "pending" || l.status === "approved")
      .slice(0, 6)
      .map((l) => ({
        ...l,
        borrowerName: store.users.find((u) => u.id === l.borrowerId)?.name || "Borrower",
        managerName: store.users.find((u) => u.id === l.managerId)?.name || "Loan Officer",
        branchName: getBranchName(l.branchId),
      }))
    const overdueLoans = store.loans
      .filter((l) => l.status === "overdue")
      .slice(0, 6)
      .map((l) => ({
        ...l,
        borrowerName: store.users.find((u) => u.id === l.borrowerId)?.name || "Borrower",
        borrowerPhone: store.users.find((u) => u.id === l.borrowerId)?.phone || "",
      }))

    return NextResponse.json({
      role: "admin",
      kpis: {
        totalPortfolioKES: outstandingKES,
        totalDisbursedKES,
        totalCollectedKES,
        collectionRatePct,
        par30Pct,
        activeBorrowers: store.users.filter((u) => u.role === "borrower" && u.status === "active").length,
        activeManagers: store.users.filter((u) => u.role === "loan_manager" && u.status === "active").length,
        pendingApprovals: store.loans.filter((l) => l.status === "pending").length,
        overdueCount: store.loans.filter((l) => l.status === "overdue").length,
      },
      monthlyTrend,
      topManagers: managers.slice(0, 3),
      branches,
      pendingLoans,
      overdueLoans,
      recentTransactions: store.transactions.slice(0, 6),
      recentAudits: store.audits.slice(0, 8),
    })
  }

  if (user.role === "loan_manager" || (user.role === "admin" && scope === "desk")) {
    const isAdminDesk = user.role === "admin"
    const scopedLoans = isAdminDesk
      ? store.loans
      : store.loans.filter((l) => l.managerId === user.id)
    const scopedBorrowers = isAdminDesk
      ? store.users.filter((u) => u.role === "borrower")
      : store.users.filter((u) => u.role === "borrower" && u.assignedManagerId === user.id)
    const scopedTxs = isAdminDesk
      ? store.transactions
      : store.transactions.filter((t) => t.managerId === user.id)

    const activeSet = scopedLoans.filter(
      (l) => l.status === "active" || l.status === "overdue" || l.status === "repaid",
    )
    const openLoans = scopedLoans.filter((l) => l.status === "active" || l.status === "overdue")
    const activeOnlyLoansCount = scopedLoans.filter((l) => l.status === "active").length
    const overdueCount = scopedLoans.filter((l) => l.status === "overdue").length

    const totalCollectedKES = activeSet.reduce((s, l) => s + l.amountRepaidKES, 0)
    const totalDisbursedKES = activeSet.reduce((s, l) => s + l.principalKES, 0)
    const totalPayableKES = activeSet.reduce((s, l) => s + l.totalPayableKES, 0)
    const outstandingKES = openLoans.reduce((s, l) => s + l.outstandingKES, 0)

    const overdueLoans = scopedLoans
      .filter((l) => l.status === "overdue")
      .map((l) => ({
        ...l,
        borrowerName: store.users.find((u) => u.id === l.borrowerId)?.name || "Borrower",
        borrowerPhone: store.users.find((u) => u.id === l.borrowerId)?.phone || "",
      }))
    const arrearsAmountKES = overdueLoans.reduce((s, l) => s + l.outstandingKES, 0)
    const par30KES = openLoans
      .filter((l) => l.overdueDays > 30 || l.status === "overdue")
      .reduce((s, l) => s + l.outstandingKES, 0)
    const par30Pct = outstandingKES > 0 ? Number(((par30KES / outstandingKES) * 100).toFixed(1)) : 0

    const pendingLoans = scopedLoans
      .filter((l) => l.status === "pending" || l.status === "approved")
      .map((l) => ({
        ...l,
        borrowerName: store.users.find((u) => u.id === l.borrowerId)?.name || "Borrower",
        borrowerPhone: store.users.find((u) => u.id === l.borrowerId)?.phone || "",
      }))
    const activeBorrowers = scopedBorrowers.filter((u) => u.status === "active").length
    const inactiveBorrowers = scopedBorrowers.length - activeBorrowers
    const allMgrRankings = computeManagerRankings("month")
    const myRankEntry = isAdminDesk ? null : allMgrRankings.find((m) => m.managerId === user.id)
    const computedRatePct =
      totalPayableKES > 0
        ? Number(Math.min(100, (totalCollectedKES / totalPayableKES) * 100).toFixed(1))
        : 0

    const dueTodayKES = Math.round(
      openLoans.reduce((s, l) => s + l.monthlyPaymentKES, 0) * 0.25,
    )
    const collectedTodayKES = Math.round(
      scopedTxs
        .filter((t) => t.type === "loan_repayment")
        .slice(0, 2)
        .reduce((s, t) => s + t.amountKES, 0),
    )

    return NextResponse.json({
      role: user.role,
      scopeLabel: isAdminDesk
        ? "All branches (Company-wide)"
        : `${getBranchName(user.branchId)} · Assigned portfolio`,
      kpis: {
        assignedPortfolioKES: outstandingKES,
        openLoansCount: openLoans.length,
        activeOnlyLoansCount,
        disbursedLoansCount: activeSet.length,
        totalLoansCount: scopedLoans.length,
        totalDisbursedKES,
        collectedKES: totalCollectedKES,
        dueTodayKES,
        collectedTodayKES,
        arrearsAmountKES,
        arrearsLoansCount: overdueCount,
        highRiskClientsCount: openLoans.filter((l) => l.overdueDays > 30).length,
        par30Pct,
        monthlyTargetKES: user.monthlyTargetKES || 900000,
        targetAttainmentPct: myRankEntry?.targetAttainmentPct ?? 0,
        collectionRatePct: myRankEntry?.collectionRatePct ?? computedRatePct,
        assignedBorrowers: scopedBorrowers.length,
        activeBorrowers,
        inactiveBorrowers,
        pendingApprovals: scopedLoans.filter((l) => l.status === "pending").length,
        readyToDisburse: scopedLoans.filter((l) => l.status === "approved").length,
        overdueCount,
        averageLoanSizeKES:
          openLoans.length > 0 ? Math.round(outstandingKES / openLoans.length) : 0,
      },
      pipeline: {
        submitted: scopedLoans.filter((l) => l.status === "pending").length,
        approved: scopedLoans.filter((l) => l.status === "approved").length,
        active: activeOnlyLoansCount,
        overdue: overdueCount,
        repaid: scopedLoans.filter((l) => l.status === "repaid").length,
        rejected: scopedLoans.filter((l) => l.status === "rejected").length,
      },
      myStanding: myRankEntry
        ? {
            rank: myRankEntry.rank,
            totalManagers: allMgrRankings.length,
            compositeScore: myRankEntry.compositeScore,
            trendDelta: myRankEntry.trendDelta,
            par30Pct: myRankEntry.par30Pct,
            avgTurnaroundHours: myRankEntry.avgTurnaroundHours,
            monthlyCollections: myRankEntry.monthlyCollections,
          }
        : null,
      pendingLoans,
      overdueLoans,
      recentTransactions: scopedTxs.slice(0, 6),
    })
  }

  // Borrower overview
  const myLoans = store.loans.filter((l) => l.borrowerId === user.id)
  const activeLoans = myLoans.filter((l) => l.status === "active" || l.status === "overdue")
  const primaryLoan = activeLoans.sort((a, b) => b.overdueDays - a.overdueDays)[0] || null
  const totalOutstandingKES = activeLoans.reduce((s, l) => s + l.outstandingKES, 0)
  const totalRepaidKES = myLoans.reduce((s, l) => s + l.amountRepaidKES, 0)
  const manager = user.assignedManagerId
    ? store.users.find((u) => u.id === user.assignedManagerId)
    : undefined
  const branch = user.branchId ? store.branches.find((b) => b.id === user.branchId) : undefined
  const nextInstallment = primaryLoan?.schedule.find(
    (s) => s.status === "overdue" || s.status === "due" || s.status === "upcoming",
  )

  return NextResponse.json({
    role: "borrower",
    kpis: {
      totalOutstandingKES,
      totalRepaidKES,
      savingsBalanceKES: user.savingsBalance || 0,
      sharesBalanceKES: user.sharesBalance || 0,
      activeLoansCount: activeLoans.length,
      pendingLoansCount: myLoans.filter((l) => l.status === "pending" || l.status === "approved").length,
      completedLoansCount: myLoans.filter((l) => l.status === "repaid").length,
      kycStatus: user.kycStatus,
    },
    primaryLoan,
    nextInstallment: nextInstallment || null,
    assignedManager: manager
      ? { id: manager.id, name: manager.name, phone: manager.phone, email: manager.email }
      : null,
    branch: branch || null,
    recentTransactions: store.transactions
      .filter((t) => t.borrowerId === user.id)
      .slice(0, 6),
    products: store.products.filter((p) => p.active),
  })
}
