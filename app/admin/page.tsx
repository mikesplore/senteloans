import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, TrendingUp, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Ensure the user is authenticated and is a system_admin
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return redirect("/admin-login")
  }

  const { data: systemUser, error: systemUserErr } = await supabase
    .from("senteloans_users")
    .select("id, role, supabase_user_id")
    .eq("supabase_user_id", user.id)
    .single()

  if (systemUserErr || !systemUser || systemUser.role !== "system_admin") {
    return redirect("/admin-login")
  }

  // Fetch stats
  const [
    { count: institutionsCount },
    { data: recentInstitutions },
    { count: usersCount },
    { data: pendingInstitutionsRows },
    { count: saccoCountRes },
    { count: moneyLenderCountRes },
    { count: mfiCountRes },
    { count: activeInstitutionsRes },
  ] = await Promise.all([
    supabase.from("senteloans_institutions").select("id", { count: "exact", head: true }),
    supabase
      .from("senteloans_institutions")
      .select("id, name, type, status, created_at")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase.from("senteloans_users").select("id", { count: "exact", head: true }),
    supabase.from("senteloans_institutions").select("id, status").eq("status", "Pending"),
    // Counts by type
    supabase.from("senteloans_institutions").select("id", { count: "exact", head: true }).eq("type", "SACCO"),
    supabase.from("senteloans_institutions").select("id", { count: "exact", head: true }).eq("type", "Money Lender"),
    supabase.from("senteloans_institutions").select("id", { count: "exact", head: true }).eq("type", "MFI"),
    // Active institutions count
    supabase.from("senteloans_institutions").select("id", { count: "exact", head: true }).eq("status", "Active"),
  ])

  const activeInstitutions = activeInstitutionsRes ?? 0
  const pendingInstitutions = pendingInstitutionsRows?.length ?? 0
  const totalUsers = usersCount ?? 0

  const saccoCount = saccoCountRes ?? 0
  const moneyLenderCount = moneyLenderCountRes ?? 0
  const mfiCount = mfiCountRes ?? 0

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-primary">System Dashboard</h1>
        <p className="text-muted-foreground">Manage institutions and monitor system-wide performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Institutions</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{institutionsCount ?? 0}</div>
            <p className="text-xs text-muted-foreground">{activeInstitutions} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Institution Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Across all institutions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Healthy</div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingInstitutions}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Institutions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(recentInstitutions ?? []).map((institution: any) => (
                <div key={institution.id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <Building2 className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{institution.name}</p>
                    <p className="text-sm text-muted-foreground">{String(institution.type)} • {institution.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Institution Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">SACCOs</span>
                <span className="font-medium">{saccoCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Money Lenders</span>
                <span className="font-medium">{moneyLenderCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">MFIs</span>
                <span className="font-medium">{mfiCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
