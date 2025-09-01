"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import {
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

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { name: "Members", href: "/members", icon: Users },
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

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard"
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
        {!collapsed && <span className="text-sm font-medium text-sidebar-foreground">Navigation</span>}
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
                  variant={active ? "secondary" : "ghost"}
                  className={cn("w-full justify-start", collapsed && "px-2")}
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
                    variant={active ? "secondary" : "ghost"}
                    className={cn("w-full justify-start", collapsed && "px-2")}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span className="ml-3">{item.name}</span>}
                  </Button>
                </Link>
              )}

              {hasSubmenu && isExpanded && !collapsed && (
                <div className="ml-6 mt-1 space-y-1">
                  {item.submenu.map((subItem) => (
                    <Link key={subItem.name} href={subItem.href}>
                      <Button
                        variant={pathname === subItem.href ? "secondary" : "ghost"}
                        size="sm"
                        className="w-full justify-start text-sm"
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
