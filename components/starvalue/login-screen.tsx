"use client"

import React, { useState } from "react"
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck, Smartphone, Trophy } from "lucide-react"
import { toast } from "sonner"
import { BrandMark } from "./brand-mark"
import { PWAInstallButton } from "@/components/pwa-install-button"

const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@starvalue.co.ke", name: "Grace Wanjiku" },
  { role: "Loan Officer", email: "manager@starvalue.co.ke", name: "Brian Kamau" },
]

export function LoginScreen() {
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Login fields
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Sign in failed.")
        return
      }
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}.`)
      window.location.replace(data.redirectTo)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword("StarValue@2026")
    setError("")
  }

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Desktop Editorial Visual Panel */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[50%] relative bg-brand text-white overflow-hidden flex-col justify-between p-10 xl:p-14">
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B3D37] via-brand/75 to-brand/50" />

        <div className="relative z-10">
          <BrandMark inverted />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="font-display text-4xl xl:text-[42px] font-bold tracking-tight leading-[1.1] text-white">
            Credit built for Kenya&apos;s pace.
          </h1>
          <p className="text-base text-slate-200 leading-relaxed">
            One workspace for admins and loan officers across Kenyan branches,
            with M-Pesa repayments and live team performance rankings. Borrowers
            are onboarded and served by their loan officer by phone.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-white/15">
            <div>
              <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-semibold">
                <Smartphone className="w-3.5 h-3.5" />
                <span>M-Pesa</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">Instant STK &amp; B2C</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-amber-300 text-xs font-semibold">
                <Trophy className="w-3.5 h-3.5" />
                <span>Rankings</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">Live officer scores</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sky-300 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>RBAC</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">Strict role portals</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-300/80">
          Star Value Kenya · Nairobi · Mombasa · Kisumu · Nakuru · Eldoret
        </p>
      </div>

      {/* Form Panel (Mobile-First Primary View) */}
      <div className="flex-1 flex flex-col justify-between min-h-screen lg:min-h-0 px-5 sm:px-8 py-6 lg:py-10">
        <div className="flex items-center justify-between gap-3 max-w-md w-full mx-auto">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <PWAInstallButton variant="button" />
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-8 lg:my-0">
          <PWAInstallButton variant="banner" className="mb-6 lg:hidden" />

          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-[28px] font-bold text-foreground tracking-tight">
              Sign in to Star Value
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5">
              Enter your account credentials to open your portal.
            </p>
          </div>

        <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="sv-email" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                Email address
              </label>
              <input
                id="sv-email"
                type="email"
                autoComplete="email"
                placeholder="name@starvalue.co.ke"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-12 rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-brand/25"
              />
            </div>
  
            <div>
              <label htmlFor="sv-password" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="sv-password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-12 rounded-xl border border-border bg-card pl-4 pr-11 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
  
            {error && (
              <p className="text-xs font-medium text-rose-600">{error}</p>
            )}
  
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
  
            {/* Quick-fill demo role selector */}
            <div className="pt-5 mt-5 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2.5">
                Quick demo access (password: <span className="font-mono text-foreground">StarValue@2026</span>)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemo(acc.email)}
                    className={`h-11 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                      email === acc.email
                        ? "border-brand bg-muted text-foreground"
                        : "border-border bg-card hover:bg-muted/60 text-foreground"
                    }`}
                  >
                    <span className="block text-xs font-bold leading-tight">{acc.role}</span>
                    <span className="block text-[10px] text-muted-foreground truncate mt-0.5">
                      {acc.name.split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        <p className="text-[11px] text-center text-muted-foreground max-w-md mx-auto">
          Star Value Kenya · All balances denominated in KES
        </p>
      </div>
    </div>
  )
}
