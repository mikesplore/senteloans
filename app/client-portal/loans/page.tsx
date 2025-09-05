"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { getCurrentInstitutionClients, getCurrentInstitutionLoans } from "@/lib/mock-data"
import { getSession } from "@/lib/session"
import { CreditCard, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function ClientLoansPage() {
  const [session, setSession] = useState(null)
  const [currentClient, setCurrentClient] = useState(null)
  const [clientLoans, setClientLoans] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const sessionData = getSession()
    if (!sessionData) {
      router.push("/client-login")
      return
    }

    setSession(sessionData)

    const clients = getCurrentInstitutionClients()
    const client = clients[0]
    setCurrentClient(client)

    if (client) {
      const loans = getCurrentInstitutionLoans().filter((loan) => loan.clientId === client.id)
      setClientLoans(loans)
    }

    setIsLoading(false)
  }, [router])

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Loans</h1>
          <p className="text-gray-600">Manage your loan applications and repayments</p>
        </div>
        <Link href="/client-portal/apply-loan">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Apply for Loan
          </Button>
        </Link>
      </div>

      {clientLoans.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No loans yet</h3>
            <p className="text-muted-foreground mb-4">Apply for your first loan to get started</p>
            <Link href="/client-portal/apply-loan">
              <Button>Apply for Loan</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {clientLoans.map((loan) => (
            <Card key={loan.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{loan.loanProduct}</CardTitle>
                  <Badge
                    variant={
                      loan.status === "Disbursed"
                        ? "default"
                        : loan.status === "Applied"
                          ? "outline"
                          : loan.status === "Defaulted"
                            ? "destructive"
                            : "secondary"
                    }
                  >
                    {loan.status}
                  </Badge>
                </div>
                <CardDescription>Application ID: {loan.applicationId}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Principal Amount</p>
                    <p className="font-medium">UGX {(loan.principalAmount / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Outstanding</p>
                    <p className="font-medium">UGX {(loan.outstandingBalance / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Interest Rate</p>
                    <p className="font-medium">{loan.interestRate}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tenure</p>
                    <p className="font-medium">{loan.tenure} months</p>
                  </div>
                </div>

                {loan.status === "Disbursed" && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Repayment Progress</span>
                      <span>
                        {Math.round(((loan.principalAmount - loan.outstandingBalance) / loan.principalAmount) * 100)}%
                      </span>
                    </div>
                    <Progress
                      value={((loan.principalAmount - loan.outstandingBalance) / loan.principalAmount) * 100}
                      className="h-2"
                    />
                  </div>
                )}

                <div className="flex space-x-2">
                  <Link href={`/client-portal/loan-details/${loan.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      View Details
                    </Button>
                  </Link>
                  {loan.status === "Disbursed" && loan.nextPaymentDate && (
                    <Button size="sm" className="flex-1">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay Now
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
