"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  type LucideIcon,
  BarChart3,
  Users,
  CreditCard,
  PiggyBank,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getSession } from "@/lib/session"

interface NavEntry {
  name: string
  href: string
  icon: LucideIcon
  submenu?: { name: string; href: string }[]
}

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  const [session, setSession] = useState<any>(null)
  const pathname = usePathname()

  useEffect(() => {
    const sessionData = getSession()
    setSession(sessionData)

    if (pathname.startsWith("/reports")) {
      setExpandedMenus((prev) => (prev.includes("Reports") ? prev : [...prev, "Reports"]))
    }
  }, [pathname])

  const getNavigation = () => {
    if (!session?.institution) {
      // Default navigation if no session
      return [
        { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
        { name: "Users", href: "/users", icon: Users },
        { name: "Loans", href: "/loans", icon: CreditCard },
        { name: "Savings", href: "/savings", icon: PiggyBank },
        { name: "Transactions", href: "/transactions", icon: ArrowUpDown },
        {
          name: "Reports",
          href: "/reports",
          icon: FileText,
          submenu: [
            { name: "Loan Reports", href: "/reports/loans" },
            { name: "Savings Reports", href: "/reports/savings" },
            { name: "Share Reports", href: "/reports/shares" },
            { name: "Statements", href: "/reports/statements" },
            { name: "Transactions", href: "/reports/transactions" },
          ],
        },
        { name: "Settings", href: "/settings", icon: Settings },
      ]
    }

    const config = session.institution?.config || {}
    const modules = config.modules || {}
    const clientTerm = config.clientTerminology || "Member"

    // Base navigation items
    const nav: NavEntry[] = [
      { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
      {
        name: clientTerm === "Member" ? "Members" : clientTerm === "Client" ? "Clients" : "Borrowers",
        href: "/users",
        icon: Users,
      },
      { name: "Loans", href: "/loans", icon: CreditCard },
    ]

    // Add Savings if enabled
    if (modules.savings) {
      nav.push({ name: "Savings", href: "/savings", icon: PiggyBank })
    }

    // Add Transactions
    nav.push({ name: "Transactions", href: "/transactions", icon: ArrowUpDown })

    // Build Reports submenu based on enabled modules
    const reportsSubmenu = [{ name: "Loan Reports", href: "/reports/loans" }]

    if (modules.savings) {
      reportsSubmenu.push({ name: "Savings Reports", href: "/reports/savings" })
    }

    if (modules.shares) {
      reportsSubmenu.push({ name: "Share Reports", href: "/reports/shares" })
    }

    reportsSubmenu.push(
      { name: "Statements", href: "/reports/statements" },
      { name: "Transactions", href: "/reports/transactions" },
    )

    nav.push({
      name: "Reports",
      href: "/reports",
      icon: FileText,
      submenu: reportsSubmenu,
    })

    nav.push({ name: "Settings", href: "/settings", icon: Settings })

    return nav
  }

  const navigation = getNavigation()

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard"
    }
    if (href === "/users") {
      return pathname.startsWith("/users") || pathname.startsWith("/members")
    }
    return pathname.startsWith(href)
  }

  const toggleSubmenu = (menuName: string) => {
    setExpandedMenus((prev) =>
      prev.includes(menuName) ? prev.filter((name) => name !== menuName) : [...prev, menuName],
    )
  }

  return (
    <div className={cn("flex flex-col border-r bg-sidebar transition-all duration-300", collapsed ? "w-16" : "w-64")}>
      <div className="flex h-16 items-center justify-between px-4 border-b">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center">
            {session?.institution ? (
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-primary">{session.institution.name}</span>
                <span className="text-xs text-muted-foreground capitalize">{session.institution.type}</span>
              </div>
            ) : (
              <Image
                src="https://res.cloudinary.com/hatari/image/upload/v1756392459/sente-loans/logos/sente-loans-full-logo-cropped_zbrxed.png"
                alt="Sente Loan"
                width={120}
                height={32}
                className="h-8 w-auto"
              />
            )}
          </Link>
        )}
        {collapsed && (
          <Link href="/dashboard" className="flex items-center justify-center">
            <Image
              src="https://res.cloudinary.com/hatari/image/upload/v1756391632/sente-loans/logos/sente-loans-symbol-logo_jyteeu.png"
              alt="Sente Loan"
              width={24}
              height={24}
              className="h-6 w-6"
            />
          </Link>
        )}
        <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} className="h-8 w-8">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <nav className="flex-1 space-y-1 p-2">
        {navigation.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          const hasSubmenu = item.submenu && item.submenu.length > 0
          const isExpanded = expandedMenus.includes(item.name)

          return (
            <div key={item.name}>
              {hasSubmenu ? (
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start text-primary hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer",
                    collapsed && "px-2",
                    active && "bg-primary/10 text-primary font-medium",
                  )}
                  onClick={() => !collapsed && toggleSubmenu(item.name)}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="ml-3 flex-1 text-left">{item.name}</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </>
                  )}
                </Button>
              ) : (
                <Link href={item.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start text-primary hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer",
                      collapsed && "px-2",
                      active && "bg-primary/10 text-primary font-medium",
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span className="ml-3">{item.name}</span>}
                  </Button>
                </Link>
              )}

              {hasSubmenu && isExpanded && !collapsed && (
                <div className="ml-6 mt-1 space-y-1">
                  {(item.submenu ?? []).map((subItem) => (
                    <Link key={subItem.name} href={subItem.href}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "w-full justify-start text-sm text-primary hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer",
                          pathname === subItem.href && "bg-primary/10 text-primary font-medium",
                        )}
                      >
                        {subItem.name}
                      </Button>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </div>
  )
}
