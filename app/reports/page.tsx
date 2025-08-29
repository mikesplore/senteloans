"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid } from "recharts"
import { Download, TrendingUp, Users, CreditCard, PiggyBank, AlertTriangle, Filter } from "lucide-react"

// Mock data for charts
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
  const [dateRange, setDateRange] = useState("6months")
  const [reportType, setReportType] = useState("overview")

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-balance">Reports & Analytics</h2>
                <p className="text-muted-foreground text-pretty">
                  Comprehensive insights into your SACCO's performance and member activities.
                </p>
              </div>
              <Button>
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>

            <div className="space-y-6">
              <div className="border-b pb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Filter className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-semibold">Report Filters</h2>
                </div>
                <p className="text-sm text-muted-foreground">Customize your report parameters</p>
              </div>

              <div className="grid gap-6 md:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="report-type">Report Type</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger className="border-border focus:border-primary">
                      <SelectValue placeholder="Select report type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="overview">Portfolio Overview</SelectItem>
                      <SelectItem value="members">Member Analysis</SelectItem>
                      <SelectItem value="loans">Loan Performance</SelectItem>
                      <SelectItem value="savings">Savings Analysis</SelectItem>
                      <SelectItem value="risk">Risk Assessment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date-range">Date Range</Label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger className="border-border focus:border-primary">
                      <SelectValue placeholder="Select date range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1month">Last Month</SelectItem>
                      <SelectItem value="3months">Last 3 Months</SelectItem>
                      <SelectItem value="6months">Last 6 Months</SelectItem>
                      <SelectItem value="1year">Last Year</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input type="date" id="start-date" className="border-border focus:border-primary" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input type="date" id="end-date" className="border-border focus:border-primary" />
                </div>
              </div>
            </div>

            {/* Key Performance Indicators */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <div className="grid gap-6 md:grid-cols-2">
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
                      <Pie
                        data={riskAnalysisData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        nameKey="category"
                      >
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

            <div className="space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-semibold">Available Reports</h2>
                <p className="text-sm text-muted-foreground">Generate and download detailed reports</p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    name: "Member Registration Report",
                    description: "Complete member data with KYC status",
                    type: "PDF",
                  },
                  {
                    name: "Loan Portfolio Analysis",
                    description: "Detailed loan performance metrics",
                    type: "Excel",
                  },
                  { name: "Savings Account Summary", description: "All savings accounts and balances", type: "PDF" },
                  { name: "Transaction History", description: "Complete transaction records", type: "Excel" },
                  {
                    name: "Risk Assessment Report",
                    description: "Portfolio risk analysis and recommendations",
                    type: "PDF",
                  },
                  { name: "Financial Statements", description: "Balance sheet and income statement", type: "PDF" },
                ].map((report, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{report.name}</p>
                      <p className="text-xs text-muted-foreground">{report.description}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge variant="outline">{report.type}</Badge>
                      <Button size="sm" variant="outline">
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
