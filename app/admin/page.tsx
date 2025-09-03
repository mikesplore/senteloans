import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, TrendingUp, AlertTriangle } from "lucide-react"
import { mockInstitutions, mockUsers } from "@/lib/config"

export default function AdminDashboard() {
  const activeInstitutions = mockInstitutions.filter((i) => i.status === "Active").length
  const totalUsers = mockUsers.filter((u) => u.institutionId).length
  const pendingInstitutions = mockInstitutions.filter((i) => i.status === "Pending").length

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
            <div className="text-2xl font-bold">{mockInstitutions.length}</div>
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
              {mockInstitutions.slice(0, 3).map((institution) => (
                <div key={institution.id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <Building2 className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{institution.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {institution.type.toUpperCase()} • {institution.status}
                    </p>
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
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">SACCOs</span>
                <span className="text-sm font-medium">{mockInstitutions.filter((i) => i.type === "sacco").length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Money Lenders</span>
                <span className="text-sm font-medium">
                  {mockInstitutions.filter((i) => i.type === "money-lender").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">MFIs</span>
                <span className="text-sm font-medium">{mockInstitutions.filter((i) => i.type === "mfi").length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
