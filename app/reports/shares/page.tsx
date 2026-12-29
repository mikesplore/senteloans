import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Filter } from "lucide-react"
import { mockMembers } from "@/lib/mock-data"

export default function ShareReportsPage() {
  const totalMembers = mockMembers.length
  const totalShares = mockMembers.reduce((sum, member) => sum + (member.numberOfShares || 0), 0)
  const totalShareValue = mockMembers.reduce((sum, member) => sum + (member.totalShareValue || 0), 0)
  const avgSharesPerMember = totalMembers > 0 ? totalShares / totalMembers : 0

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Share Reports</h1>
          <p className="text-muted-foreground">Member shareholding analysis and equity distribution</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Shareholders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMembers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Shares</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{totalShares}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Share Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">KES {(totalShareValue || 0).toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Avg Shares/Member</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(avgSharesPerMember || 0)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Export */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Export
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <Label htmlFor="memberType">Member Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="group">Group</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="shareRange">Share Range</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All Ranges" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ranges</SelectItem>
                    <SelectItem value="1-10">1-10 Shares</SelectItem>
                    <SelectItem value="11-50">11-50 Shares</SelectItem>
                    <SelectItem value="51+">51+ Shares</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dateFrom">Date From</Label>
                <Input type="date" />
              </div>
              <div>
                <Label htmlFor="dateTo">Date To</Label>
                <Input type="date" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button>Apply Filters</Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export to Excel
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export to PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Share Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Member Shareholding Details</CardTitle>
            <CardDescription>Detailed view of member share ownership</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member ID</TableHead>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Member Type</TableHead>
                  <TableHead>Number of Shares</TableHead>
                  <TableHead>Share Value</TableHead>
                  <TableHead>Total Value</TableHead>
                  <TableHead>Join Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">{member.clientNumber}</TableCell>
                    <TableCell>{member.fullName}</TableCell>
                    <TableCell>{member.clientType}</TableCell>
                    <TableCell>{member.numberOfShares || 0}</TableCell>
                    <TableCell>KES {(member.shareValue || 0).toLocaleString()}</TableCell>
                    <TableCell>KES {(member.totalShareValue || 0).toLocaleString()}</TableCell>
                    <TableCell>{member.joinDate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
