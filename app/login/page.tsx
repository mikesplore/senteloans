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

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())

    if (!user) {
      setError("Invalid email address")
      setIsLoading(false)
      return
    }

    // Store user session data in localStorage for demo purposes
    const sessionData = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      institutionId: user.institutionId,
    }

    // If user is institution admin, get institution config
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
      // Redirect based on user role
      if (user.role === "system-admin") {
        router.push("/admin")
      } else {
        router.push("/dashboard")
      }
    }, 1000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mb-4">
            <Link href="/" className="text-2xl font-bold text-primary">
              Sente Loan
            </Link>
          </div>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Sign in to your financial management dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@yourinstitution.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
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
              />
            </div>

            {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Demo Login Credentials:</h4>
            <div className="text-xs space-y-1 text-muted-foreground">
              <div>
                <strong>SACCO:</strong> admin@kampalasacco.ug
              </div>
              <div>
                <strong>MFI:</strong> admin@opportunityug.com
              </div>
              <div>
                <strong>Money Lender:</strong> admin@quickcash.ug
              </div>
              <div>
                <strong>System Admin:</strong> admin@senteloans.com
              </div>
            </div>
          </div>

          <div className="mt-6 text-center text-sm">
            <p className="text-muted-foreground">
              Don't have an account?{" "}
              <Link href="/register" className="text-primary hover:underline">
                Get started
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              ← Back to homepage
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
