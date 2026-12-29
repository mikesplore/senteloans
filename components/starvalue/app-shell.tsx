"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChart3,
  CreditCard,
  FilePlus2,
  Home,
  LogOut,
  ReceiptText,
  Settings,
  Smartphone,
  Trophy,
  UserCircle2,
  Users,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import type { PublicUser } from "@/lib/starvalue/types"
import { getInitials, getRoleLabel } from "@/lib/starvalue/format"
import { BrandMark } from "./brand-mark"
import { PWAInstallButton } from "@/components/pwa-install-button"

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

function getNavItems(role: PublicUser["role"]): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/admin", icon: Home, exact: true },
      { label: "Rankings", href: "/admin/rankings", icon: Trophy },
      { label: "Loans", href: "/admin/loans", icon: CreditCard },
      { label: "People", href: "/admin/users", icon: Users },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ]
  }
  if (role === "loan_manager") {
    return [
      { label: "Desk", href: "/manager", icon: Home, exact: true },
      { label: "Loans", href: "/manager/loans", icon: CreditCard },
      { label: "Borrowers", href: "/manager/borrowers", icon: Users },
      { label: "Collect", href: "/manager/collections", icon: Smartphone },
    ]
  }
  return [
    { label: "Home", href: "/borrower", icon: Home, exact: true },
    { label: "Loans", href: "/borrower/loans", icon: Wallet },
    { label: "Apply", href: "/borrower/apply", icon: FilePlus2 },
    { label: "Receipts", href: "/borrower/transactions", icon: ReceiptText },
    { label: "Profile", href: "/borrower/profile", icon: UserCircle2 },
  ]
}

interface AppShellProps {
  user: PublicUser
  branchName?: string
  title?: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
}

export function AppShell({
  user,
  branchName,
  title,
  subtitle,
  action,
  children,
}: AppShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const navItems = getNavItems(user.role)

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href
    return pathname === item.href || pathname.startsWith(`${item.href}/`)
  }

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "X-Requested-With": "StarValue" },
      })
      toast.success("Signed out safely.")
      router.replace("/")
      router.refresh()
    } catch {
      toast.error("Could not sign out. Try again.")
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-sidebar border-r border-sidebar-border z-30">
        <div className="h-16 px-5 flex items-center border-b border-sidebar-border shrink-0">
          <Link href={navItems[0].href} className="hover:opacity-90 transition-opacity">
            <BrandMark />
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 h-10 px-3.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#0E4D45] text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}

          {user.role === "admin" && (
            <Link
              href="/manager"
              className={`flex items-center gap-3 h-10 px-3.5 mt-4 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                pathname.startsWith("/manager")
                  ? "bg-[#EEF3F1] text-[#0E4D45] font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Loan Officer Desk</span>
            </Link>
          )}
        </nav>

        {/* Sidebar Footer with explicit spacing and zero overlap */}
        <div className="shrink-0 px-3 py-3 border-t border-sidebar-border flex flex-col gap-2.5 bg-sidebar">
          <PWAInstallButton variant="menu" />

          <div className="pt-2.5 border-t border-sidebar-border flex items-center gap-3 px-1.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#EEF3F1] text-[#0E4D45] border border-[#0E4D45]/15 flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate leading-snug">
                {user.name}
              </p>
              <p className="text-[11px] text-muted-foreground truncate leading-snug">
                {getRoleLabel(user.role)}
                {branchName ? ` · ${branchName}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="w-full h-9 flex items-center justify-center gap-2 px-3 rounded-xl border border-border bg-background text-xs font-semibold text-foreground hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Compact Mobile Sticky Header */}
        <header className="lg:hidden sticky top-0 z-20 min-h-14 bg-card/95 backdrop-blur-md border-b border-border px-4 py-2 flex items-center justify-between gap-2 pt-safe">
          <Link href={navItems[0].href} className="shrink-0" aria-label="Star Value home">
            <BrandMark compact />
          </Link>
          <div className="min-w-0 flex-1 px-1 leading-tight">
            <p className="text-xs font-semibold text-foreground truncate">{user.name}</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">
              {getRoleLabel(user.role)}
              {branchName ? ` · ${branchName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            aria-label="Sign out"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-rose-700 hover:bg-muted transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-8 max-w-6xl w-full mx-auto">
          <PWAInstallButton variant="banner" className="mb-4 lg:hidden" />

          {(title || action) && (
            <div className="mb-5 sm:mb-6">
              <div className="flex items-start justify-between gap-3 sm:gap-6">
                {title && (
                  <h1 className="min-w-0 font-display text-xl sm:text-[26px] font-bold text-foreground tracking-tight leading-tight">
                    {title}
                  </h1>
                )}
                {action && <div className="shrink-0">{action}</div>}
              </div>
              {subtitle && (
                <p className="text-sm text-muted-foreground mt-1 leading-snug max-w-3xl">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-card/95 backdrop-blur-md border-t border-border pb-safe"
      >
        <div
          className="grid h-16 max-w-lg mx-auto"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#0E4D45] font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
