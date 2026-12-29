import { NextResponse, type NextRequest } from "next/server"
import { requireApiRole } from "@/lib/starvalue/auth"
import {
  computeBorrowerRankings,
  computeBranchRankings,
  computeManagerRankings,
} from "@/lib/starvalue/rankings"
import type { RankingPeriod } from "@/lib/starvalue/types"

export async function GET(req: NextRequest) {
  // Strictly Admin-only performance rankings
  const gate = await requireApiRole(["admin"], req)
  if (gate.errorResponse) return gate.errorResponse

  const rawPeriod = req.nextUrl.searchParams.get("period")
  const period: RankingPeriod =
    rawPeriod === "month" || rawPeriod === "quarter" || rawPeriod === "ytd"
      ? rawPeriod
      : "month"

  const managers = computeManagerRankings(period)
  const borrowers = computeBorrowerRankings()
  const branches = computeBranchRankings(period)

  return NextResponse.json({
    period,
    managers,
    borrowers,
    branches,
    summary: {
      topManager: managers[0] || null,
      avgScore:
        managers.length > 0
          ? Number(
              (managers.reduce((s, m) => s + m.compositeScore, 0) / managers.length).toFixed(1),
            )
          : 0,
      avgCollectionRate:
        managers.length > 0
          ? Number(
              (managers.reduce((s, m) => s + m.collectionRatePct, 0) / managers.length).toFixed(1),
            )
          : 0,
      topBranch: branches[0] || null,
      primeBorrowers: borrowers.filter((b) => b.tier === "Prime").length,
      watchBorrowers: borrowers.filter((b) => b.tier === "Watch").length,
    },
  })
}
