import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Search, User } from "lucide-react"
import { mockMembers } from "@/lib/mock-data"

export default function StatementsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Member Statements</h1>
          <p className="text-muted-foreground">Generate and download member account statements</p>
        </div>

        {/* Member Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Member
            </CardTitle>
            <CardDescription>Search for a member to generate their statement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <Label htmlFor="memberSearch">Member Name or ID</Label>
                <Input id="memberSearch" placeholder="Enter member name or ID..." className="w-full" />
              </div>
              <div>
                <Label htmlFor="statementType">Statement Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select statement type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Full Account Statement</SelectItem>
                    <SelectItem value="savings">Savings Statement</SelectItem>
                    <SelectItem value="loans">Loan Statement</SelectItem>
                    <SelectItem value="shares">Share Statement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="period">Period</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1month">Last 1 Month</SelectItem>
                    <SelectItem value="3months">Last 3 Months</SelectItem>
                    <SelectItem value="6months">Last 6 Months</SelectItem>
                    <SelectItem value="1year">Last 1 Year</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button>
                <Search className="h-4 w-4 mr-2" />
                Search Member
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Member Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Search Results
            </CardTitle>
            <CardDescription>Select a member to generate their statement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockMembers.slice(0, 5).map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{member.fullName}</div>
                    <div className="text-sm text-muted-foreground">
                      ID: {member.memberNumber} • Phone: {member.phoneNumber}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Shares: {member.numberOfShares || 0} • Total Value: UGX{" "}
                      {(member.totalShareValue || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      PDF Statement
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Excel Statement
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
