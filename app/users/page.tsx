"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
// Removed mock-data; we'll fetch from live API
import { Search, Plus, Eye, Edit } from "lucide-react"
import Link from "next/link"
import { getSession } from "@/lib/session"

type UiClient = {
  id: string
  fullName: string
  clientNumber: string
  phoneNumber: string
  email: string
  location: string
  status: string
  kycStatus: string
  loanOfficer: string
}

export default function UsersPage() {
  const [users, setUsers] = useState<UiClient[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [kycFilter, setKycFilter] = useState<string>("all")
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function loadClients() {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (searchTerm.trim()) params.set("search", searchTerm.trim())
      if (statusFilter !== "all") params.set("status", statusFilter)
      if (kycFilter !== "all") params.set("kyc", kycFilter)
      params.set("limit", "50")
      const res = await fetch(`/api/institution/clients?${params.toString()}`, { cache: "no-store" })
      if (!res.ok) {
        const { error } = await res.json()
        throw new Error(error || "Failed to load clients")
      }
      const { clients } = (await res.json()) as {
        clients: Array<{
          id: string
          client_number: string
          full_name: string
          phone_number: string
          email: string | null
          district: string | null
          status: string
          kyc_status: string
          loan_officer: string | null
        }>
      }
      const mapped: UiClient[] = clients.map((c) => ({
        id: c.id,
        fullName: c.full_name,
        clientNumber: c.client_number,
        phoneNumber: c.phone_number,
        email: c.email || "",
        location: c.district || "",
        status: c.status,
        kycStatus: c.kyc_status,
        loanOfficer: c.loan_officer || "",
      }))
      setUsers(mapped)
    } catch (e: any) {
      setError(e?.message || "Failed to load clients")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const sessionData = getSession()
    setSession(sessionData)
    loadClients()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // reload when filters/search change with a small debounce
    const t = setTimeout(() => {
      loadClients()
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, statusFilter, kycFilter])

  const getTerminology = () => {
    if (!session?.institution?.config) {
      return {
        singular: "Member",
        plural: "Members",
        management: "Member Management",
        description: "Manage SACCO members, track KYC status, and handle registrations.",
        addButton: "Add Member",
        searchPlaceholder: "Search by name, member number, or phone...",
        listDescription: "Complete list of SACCO members with their status and information.",
      }
    }

    const clientTerm = session.institution.config.clientTerminology || "Member"
    const institutionType = session.institution.type

    if (clientTerm === "Borrower") {
      return {
        singular: "Borrower",
        plural: "Borrowers",
        management: "Borrower Management",
        description: "Manage borrowers, track KYC status, and handle registrations.",
        addButton: "Add Borrower",
        searchPlaceholder: "Search by name, borrower number, or phone...",
        listDescription: "Complete list of borrowers with their status and information.",
      }
    } else if (clientTerm === "Client") {
      return {
        singular: "Client",
        plural: "Clients",
        management: "Client Management",
        description: "Manage clients, track KYC status, and handle registrations.",
        addButton: "Add Client",
        searchPlaceholder: "Search by name, client number, or phone...",
        listDescription: "Complete list of clients with their status and information.",
      }
    }

    return {
      singular: "Member",
      plural: "Members",
      management: "Member Management",
      description: "Manage SACCO members, track KYC status, and handle registrations.",
      addButton: "Add Member",
      searchPlaceholder: "Search by name, member number, or phone...",
      listDescription: "Complete list of SACCO members with their status and information.",
    }
  }

  const terminology = getTerminology()

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      (user.fullName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (user.clientNumber?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (user.phoneNumber || "").includes(searchTerm)
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    const matchesKyc = kycFilter === "all" || user.kycStatus === kycFilter

    return matchesSearch && matchesStatus && matchesKyc
  })

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Active":
        return "default"
      case "Inactive":
        return "secondary"
      case "Suspended":
        return "destructive"
      default:
        return "outline"
    }
  }

  const getKycBadgeVariant = (kycStatus: string) => {
    switch (kycStatus) {
      case "Verified":
        return "default"
      case "Pending":
        return "secondary"
      case "Rejected":
        return "destructive"
      default:
        return "outline"
    }
  }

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
                <h2 className="text-3xl font-bold text-balance">{terminology.management}</h2>
                <p className="text-muted-foreground text-pretty">{terminology.description}</p>
              </div>
              <Link href="/users/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {terminology.addButton}
                </Button>
              </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total {terminology.plural}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Active {terminology.plural}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.filter((m) => m.status === "Active").length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">KYC Verified</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.filter((m) => m.kycStatus === "Verified").length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Pending KYC</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.filter((m) => m.kycStatus === "Pending").length}</div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-semibold">Search & Filter {terminology.plural}</h2>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={terminology.searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-border focus:border-primary"
                  />
                </div>
              </div>
            </div>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {terminology.plural} ({filteredUsers.length})
                </CardTitle>
                <CardDescription>{terminology.listDescription}</CardDescription>
              </CardHeader>
              <CardContent>
                {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
                {loading && <div className="text-sm text-muted-foreground mb-2">Loading...</div>}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{terminology.singular}</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>KYC</TableHead>
                      <TableHead>Loan Officer</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-medium">{user.fullName}</div>
                          <div className="text-sm text-muted-foreground">{user.clientNumber}</div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">{user.phoneNumber}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{user.location}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(user.status)}>{user.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getKycBadgeVariant(user.kycStatus)}>{user.kycStatus}</Badge>
                        </TableCell>
                        <TableCell>{user.loanOfficer}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Link href={`/users/${user.id}`}>
                              <Button variant="ghost" size="icon">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Link href={`/users/${user.id}/edit`}>
                              <Button variant="ghost" size="icon">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
