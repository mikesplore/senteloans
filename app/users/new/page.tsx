"use client"

import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { MemberRegistrationForm } from "@/components/member-registration-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewMemberPage() {
  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Header with Back Button */}
            <div className="flex items-center gap-4">
              <Link href="/members">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h2 className="text-3xl font-bold text-balance">Register New Member</h2>
                <p className="text-muted-foreground text-pretty">
                  Add a new member to the SACCO with their complete information and documentation.
                </p>
              </div>
            </div>

            {/* Registration Form */}
            <div className="bg-card rounded-lg border p-6">
              <MemberRegistrationForm />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
