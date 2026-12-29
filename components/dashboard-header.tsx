"use client"

import { Search, User, LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NotificationBell } from "@/components/notification-bell"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { getSession, clearSession, setSession as persistSession } from "@/lib/session"
import { useEffect, useState } from "react"

export function DashboardHeader() {
  const router = useRouter()
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    setSession(getSession())
  }, [])

  useEffect(() => {
    // Ensure institution name/type are present in session for header title
    const s = getSession()
    if (s?.institution?.name && s?.institution?.type) return
    ;(async () => {
      try {
        const res = await fetch("/api/institution/organization", { cache: "no-store" })
        if (!res.ok) return
        const org = await res.json()
        const updated = {
          ...(s || {}),
          institutionId: s?.institutionId || org?.id || s?.institution?.id,
          institution: {
            id: s?.institution?.id || org?.id || s?.institutionId || "",
            name: org?.name || s?.institution?.name || "",
            type: org?.type || s?.institution?.type || "",
            config: s?.institution?.config,
          },
        }
        persistSession(updated as any)
        setSession((prev: any) => ({ ...prev, ...updated }))
      } catch {
        // ignore
      }
    })()
  }, [])

  useEffect(() => {
    // If there is no local session OR session is missing name/email,
    // fetch profile and persist to local session for consistency across the app
    const s = getSession()
    if (s && s?.name && s?.email) return
    ;(async () => {
      try {
        const res = await fetch("/api/institution/profile", { cache: "no-store" })
        if (!res.ok) return
        const prof = await res.json()
        const updated = {
          ...(s || {}),
          userId: s?.userId || "",
          email: prof.email || s?.email || "",
          name: prof.name || s?.name || "",
          role: s?.role || prof.role || "",
          institutionId: s?.institutionId,
          institution: s?.institution,
        }
        persistSession(updated as any)
        setSession(updated as any)
      } catch {
        // ignore
      }
    })()
  }, [])

  const handleLogout = async () => {
    try {
      // Clear any legacy local session (pre-migration)
      clearSession()
      // Invalidate Supabase auth cookies
      await fetch("/api/logout", { method: "POST" })
    } catch {
      // ignore
    } finally {
      router.push("/login")
      router.refresh()
    }
  }

  return (
    <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
      <div className="flex h-16 items-center px-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-auto">
              <Image
                src="https://res.cloudinary.com/hatari/image/upload/v1756391632/sente-loans/logos/sente-loans-symbol-logo_jyteeu.png"
                alt="Sente Loan"
                width={32}
                height={32}
                className="h-8 w-auto"
              />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-primary">
                {session?.institution?.name || "SenteLoans"}
              </h1>
              {session?.institution && (
                <p className="text-xs text-muted-foreground">{session.institution.type}</p>
              )}
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search members, loans..." className="w-64 pl-10" />
          </div>

          <NotificationBell apiEndpoint="/api/institution/notifications" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{session?.name || "User"}</p>
                  <p className="text-xs text-muted-foreground">{session?.email || ""}</p>
                  {session?.institution && (
                    <p className="text-xs text-muted-foreground">
                      {session.institution.name} ({session.institution.type})
                    </p>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/settings")}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
