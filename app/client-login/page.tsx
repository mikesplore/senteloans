"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { mockUsers, mockInstitutions } from "@/lib/config"
import { ArrowLeft, Smartphone, Shield, Clock } from "lucide-react"

export default function ClientLoginPage() {
  const [phoneOrEmail, setPhoneOrEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // First try to find in admin users (for institution admins)
    let user = mockUsers.find((u) => u.email.toLowerCase() === phoneOrEmail.toLowerCase() || u.phone === phoneOrEmail)

    // If not found in admin users, try to find in client data
    if (!user) {
      // Import client data functions
      const { getCurrentInstitutionClients } = await import("@/lib/mock-data")

      // Check all institutions for this client
      const allInstitutions = mockInstitutions
      for (const institution of allInstitutions) {
        // Temporarily set session to check each institution's clients
        const tempSession = { institution: { id: institution.id } }
        localStorage.setItem("senteloans_session", JSON.stringify(tempSession))

        const clients = getCurrentInstitutionClients()
        const client = clients.find(
          (c) => c.email?.toLowerCase() === phoneOrEmail.toLowerCase() || c.phone === phoneOrEmail,
        )

        if (client) {
          user = {
            id: client.id,
            email: client.email || "",
            name: client.name,
            phone: client.phone || "",
            role: "client",
            institutionId: institution.id,
          }
          break
        }
      }
    }

    if (!user || user.role === "system-admin") {
      setError("Invalid login credentials")
      setIsLoading(false)
      return
    }

    // Store client session data
    const sessionData = {
      userId: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: "client",
      institutionId: user.institutionId,
    }

    // Get institution config
    if (user.institutionId) {
      const institution = mockInstitutions.find((i) => i.id === user.institutionId)
      if (institution) {
        sessionData.institution = {
          id: institution.id,
          name: institution.name,
          type: institution.type,
          config: institution.config,
        }
      }
    }

    localStorage.setItem("senteloans_session", JSON.stringify(sessionData))

    // Simulate login process
    setTimeout(() => {
      setIsLoading(false)
      router.push("/client-portal")
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground p-4">
        <div className="flex items-center space-x-3">
          <Link href="/">
            <Button size="sm" variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-primary-foreground">Client Portal</h1>
            <p className="text-sm opacity-90 text-primary-foreground">Secure access to your account</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Card className="w-full">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Welcome Back</CardTitle>
            <CardDescription>Sign in to access your financial information</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phoneOrEmail">Phone Number or Email</Label>
                <Input
                  id="phoneOrEmail"
                  type="text"
                  placeholder="0700123456 or email@example.com"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  required
                  className="form-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Any password (demo mode)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="form-input"
                />
              </div>

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-12" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Demo Login Credentials:</h4>
              <div className="text-xs space-y-1 text-muted-foreground">
                <div>
                  <strong>SACCO Member:</strong> sarah.nakamya@email.com
                </div>
                <div>
                  <strong>MFI Client:</strong> grace.namugga@email.com
                </div>
                <div>
                  <strong>Money Lender Borrower:</strong> moses.kiprotich@email.com
                </div>
              </div>
            </div>

            <div className="mt-4 text-center">
              <Link href="/forgot-password" className="text-sm text-accent hover:underline">
                Forgot your password?
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-center">Why use our portal?</h3>
          <div className="grid gap-4">
            <div className="flex items-center space-x-3 p-3 bg-card rounded-lg border">
              <Smartphone className="h-8 w-8 text-primary" />
              <div>
                <h4 className="font-medium">Mobile Optimized</h4>
                <p className="text-sm text-muted-foreground">Designed for your smartphone with fast loading</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-card rounded-lg border">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h4 className="font-medium">Secure & Safe</h4>
                <p className="text-sm text-muted-foreground">
                  Your financial data is protected with bank-level security
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-card rounded-lg border">
              <Clock className="h-8 w-8 text-primary" />
              <div>
                <h4 className="font-medium">24/7 Access</h4>
                <p className="text-sm text-muted-foreground">Check your account anytime, anywhere</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to homepage
          </Link>
        </div>
      </div>
    </div>
  )
}
