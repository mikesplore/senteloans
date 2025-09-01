import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid } from "recharts"
import { Download, TrendingUp, Users, CreditCard, PiggyBank, AlertTriangle, FileText } from "lucide-react"

const monthlyGrowthData = [
  { month: "Jan", members: 120, loans: 45, savings: 38000000 },
  { month: "Feb", members: 128, loans: 52, savings: 41000000 },
  { month: "Mar", members: 135, loans: 48, savings: 43500000 },
  { month: "Apr", members: 142, loans: 55, savings: 45200000 },
  { month: "May", members: 148, loans: 61, savings: 44800000 },
  { month: "Jun", members: 156, loans: 58, savings: 45600000 },
]

const loanPortfolioData = [
  { product: "Personal Loan", amount: 35000000, count: 45, color: "#22c55e" },
  { product: "Agricultural Loan", amount: 28000000, count: 32, color: "#3b82f6" },
  { product: "Emergency Loan", amount: 15900000, count: 28, color: "#f59e0b" },
]

const riskAnalysisData = [
  { category: "Low Risk", value: 65, color: "#22c55e" },
  { category: "Medium Risk", value: 25, color: "#f59e0b" },
  { category: "High Risk", value: 10, color: "#ef4444" },
]

const chartConfig = {
  members: {
    label: "Members",
    color: "#22c55e",
  },
  loans: {
    label: "Loans",
    color: "#3b82f6",
  },
  savings: {
    label: "Savings (UGX)",
    color: "#8b5cf6",
  },
}

export default function ReportsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive financial insights and detailed reporting for better decision making
          </p>
        </div>

        {/* Key Performance Indicators */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Portfolio Growth</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+12.5%</div>
              <p className="text-xs text-muted-foreground">vs previous period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Member Retention</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">94.2%</div>
              <p className="text-xs text-muted-foreground">Active member rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Loan Recovery</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">91.5%</div>
              <p className="text-xs text-muted-foreground">Collection efficiency</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Savings Growth</CardTitle>
              <PiggyBank className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+8.3%</div>
              <p className="text-xs text-muted-foreground">Monthly increase</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          {/* Monthly Growth Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Growth Trends</CardTitle>
              <CardDescription>Member growth and portfolio performance over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <LineChart data={monthlyGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Line
                    type="monotone"
                    dataKey="members"
                    stroke="var(--color-members)"
                    strokeWidth={2}
                    name="Members"
                  />
                  <Line type="monotone" dataKey="loans" stroke="var(--color-loans)" strokeWidth={2} name="Loans" />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Loan Portfolio Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Loan Portfolio Distribution</CardTitle>
              <CardDescription>Breakdown by loan product type</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <BarChart data={loanPortfolioData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="product" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="amount" fill="#3b82f6" name="Amount (UGX)" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Risk Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Risk Assessment</CardTitle>
              <CardDescription>Portfolio risk distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <PieChart>
                  <Pie data={riskAnalysisData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="category">
                    {riskAnalysisData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Summary</CardTitle>
              <CardDescription>Key metrics and alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Active Loans</span>
                <Badge variant="secondary">105 loans</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overdue Loans</span>
                <Badge variant="destructive">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  12 loans
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Loan Size</span>
                <span className="text-sm font-medium">UGX 1.2M</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Member Satisfaction</span>
                <Badge variant="default">4.2/5.0</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Operational Efficiency</span>
                <Badge variant="secondary">87%</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Access to Report Types */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Quick Access to Reports
            </CardTitle>
            <CardDescription>Navigate to specific report sections using the sidebar menu</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <Button variant="outline" className="h-20 flex-col bg-transparent">
                <CreditCard className="h-6 w-6 mb-2" />
                <span className="text-sm">Loan Reports</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col bg-transparent">
                <PiggyBank className="h-6 w-6 mb-2" />
                <span className="text-sm">Savings Reports</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col bg-transparent">
                <TrendingUp className="h-6 w-6 mb-2" />
                <span className="text-sm">Share Reports</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col bg-transparent">
                <FileText className="h-6 w-6 mb-2" />
                <span className="text-sm">Statements</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col bg-transparent">
                <Download className="h-6 w-6 mb-2" />
                <span className="text-sm">Transactions</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
