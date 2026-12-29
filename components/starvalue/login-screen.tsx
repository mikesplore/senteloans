"use client"

import React, { useState } from "react"
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck, Smartphone, Trophy } from "lucide-react"
import { toast } from "sonner"
import { KENYAN_COUNTIES } from "@/lib/starvalue/format"
import { BrandMark } from "./brand-mark"
import { PWAInstallButton } from "@/components/pwa-install-button"

const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@starvalue.co.ke", name: "Grace Wanjiku" },
  { role: "Loan Officer", email: "manager@starvalue.co.ke", name: "Brian Kamau" },
  { role: "Borrower", email: "borrower@starvalue.co.ke", name: "Peter Mwangi" },
]

export function LoginScreen({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  const [mode, setMode] = useState<"login" | "register">(initialMode)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Login fields
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  // Register fields (borrower only)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [nationalId, setNationalId] = useState("")
  const [county, setCounty] = useState("Nairobi")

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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "StarValue",
        },
        body: JSON.stringify({ name, email, phone, nationalId, county, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Registration failed.")
        return
      }
      toast.success("Borrower account created.")
      window.location.replace(data.redirectTo || "/borrower")
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (demoEmail: string) => {
    setMode("login")
    setEmail(demoEmail)
    setPassword("StarValue@2026")
    setError("")
  }

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Desktop Editorial Visual Panel */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[50%] relative bg-[#0B1F3A] text-white overflow-hidden flex-col justify-between p-10 xl:p-14">
        <img
          src="/images/nairobi-hero.jpg"
          alt="Nairobi financial district at twilight"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081528] via-[#0B1F3A]/75 to-[#0B1F3A]/50" />

        <div className="relative z-10">
          <BrandMark inverted />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="font-display text-4xl xl:text-[42px] font-bold tracking-tight leading-[1.1] text-white">
            Credit built for Kenya&apos;s pace.
          </h1>
          <p className="text-base text-slate-200 leading-relaxed">
            One workspace connecting admins, loan officers, and borrowers across
            five Kenyan branches with M-Pesa Express repayments and live team
            performance rankings.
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
              {mode === "login" ? "Sign in to Star Value" : "Create borrower account"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5">
              {mode === "login"
                ? "Enter your account credentials to open your portal."
                : "Register to apply for loans and repay via M-Pesa."}
            </p>
          </div>

          {/* Segmented Mode Switch */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-muted mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login")
                setError("")
              }}
              className={`h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register")
                setError("")
              }}
              className={`h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Join as Borrower
            </button>
          </div>

          {mode === "login" ? (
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
                  className="w-full h-12 rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/25 dark:focus:ring-emerald-500/35"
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
                    className="w-full h-12 rounded-xl border border-border bg-card pl-4 pr-11 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/25 dark:focus:ring-emerald-500/35"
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
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#0B1F3A] hover:bg-[#132f55] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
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
                          ? "border-[#0B1F3A] dark:border-emerald-500 bg-muted text-foreground"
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
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-muted-foreground mb-1">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  placeholder="Jane Wambui"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-muted-foreground mb-1">
                    M-Pesa Phone
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="0712 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                  />
                </div>
                <div>
                  <label htmlFor="reg-id" className="block text-xs font-semibold text-muted-foreground mb-1">
                    Kenyan National ID
                  </label>
                  <input
                    id="reg-id"
                    type="text"
                    inputMode="numeric"
                    placeholder="32456789"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-muted-foreground mb-1">
                    Email address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="jane@example.co.ke"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                  />
                </div>
                <div>
                  <label htmlFor="reg-county" className="block text-xs font-semibold text-muted-foreground mb-1">
                    County
                  </label>
                  <select
                    id="reg-county"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className="w-full h-11 rounded-xl border border-border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                  >
                    {KENYAN_COUNTIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-pass" className="block text-xs font-semibold text-muted-foreground mb-1">
                  Create password
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                  className="w-full h-11 rounded-xl border border-border bg-card px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account…</span>
                  </>
                ) : (
                  <>
                    <span>Create Borrower Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <p className="text-[11px] text-center text-muted-foreground max-w-md mx-auto">
          Star Value Kenya · All balances denominated in KES
        </p>
      </div>
    </div>
  )
}
