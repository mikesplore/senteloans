"use client"

import React from "react"
import Link from "next/link"
import {
  ExternalLink,
  FilePlus2,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Plus,
  Share2,
} from "lucide-react"
import type { PublicUser } from "@/lib/starvalue/types"
import { formatLocalPhone, formatWhatsAppUrl, getInitials } from "@/lib/starvalue/format"

interface EnrichedBorrower extends PublicUser {
  clientCode?: string
  branchName: string
  managerName: string
}

export function BorrowerProfileHeader({
  borrower,
  officerName,
  updatingGps,
  onCaptureGps,
  onShare,
}: {
  borrower: EnrichedBorrower
  officerName: string
  updatingGps: boolean
  onCaptureGps: () => void
  onShare: () => void
}) {
  const mapsUrl = borrower.gps
    ? `https://maps.google.com/?q=${borrower.gps.lat},${borrower.gps.lng}`
    : null

  return (
    <div className="space-y-4">
      <section className="rounded-3xl bg-gradient-to-br from-[#0B3D38] via-[#0E4D45] to-[#1A7B6B] text-white p-5 space-y-4">
        <div className="flex items-start gap-3.5">
          {borrower.borrowerPhotoUrl ? (
            <img
              src={borrower.borrowerPhotoUrl}
              alt={borrower.name}
              className="w-14 h-14 rounded-2xl object-cover border border-white/25 shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center font-display text-lg font-bold shrink-0">
              {getInitials(borrower.name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold leading-tight break-words">
                {borrower.name}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  borrower.status === "active"
                    ? "bg-[#129E79]/30 text-emerald-100 border border-emerald-300/30"
                    : "bg-rose-500/30 text-rose-100 border border-rose-300/30"
                }`}
              >
                {borrower.status === "active" ? "Active" : "Suspended"}
              </span>
            </div>
            <p className="text-xs text-emerald-100/85 mt-1 tabular-nums">
              Client #{borrower.clientCode || "N/A"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 pt-3 border-t border-white/15 text-xs">
          <div>
            <p className="text-emerald-100/70">Phone</p>
            <p className="font-semibold text-white mt-0.5 tabular-nums">
              {formatLocalPhone(borrower.phone)}
            </p>
          </div>
          <div>
            <p className="text-emerald-100/70">National ID</p>
            <p className="font-semibold text-white mt-0.5 tabular-nums">
              {borrower.nationalId || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-emerald-100/70">Location</p>
            <p className="font-semibold text-white mt-0.5 truncate">
              {borrower.location || borrower.county || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-emerald-100/70">Business</p>
            <p className="font-semibold text-white mt-0.5 truncate">
              {borrower.businessName || borrower.occupation || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-emerald-100/70">Branch</p>
            <p className="font-semibold text-white mt-0.5 truncate">{borrower.branchName}</p>
          </div>
          <div>
            <p className="text-emerald-100/70">Loan Officer</p>
            <p className="font-semibold text-white mt-0.5 truncate">{borrower.managerName}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-card border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#E4F2EF] dark:bg-emerald-950/60 text-[#0E4D45] dark:text-emerald-300 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">Borrower location</p>
            {borrower.gps ? (
              <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                {borrower.gps.lat.toFixed(6)}, {borrower.gps.lng.toFixed(6)}
                {borrower.landmarkNote ? ` | ${borrower.landmarkNote}` : ""}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground mt-0.5">
                No GPS pin recorded yet. Capture location on site.
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="h-10 px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open map</span>
            </a>
          )}
          <button
            type="button"
            onClick={onCaptureGps}
            disabled={updatingGps}
            className="h-10 px-3.5 rounded-xl bg-[#0E4D45] hover:bg-[#0b3d37] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {updatingGps ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span>{borrower.gps ? "Update GPS" : "Capture GPS"}</span>
          </button>
        </div>
      </section>

      <section className="rounded-2xl bg-card border border-border p-4 space-y-2.5">
        <p className="text-xs font-semibold text-muted-foreground">Quick actions</p>
        <div className="grid grid-cols-3 gap-2.5">
          <a
            href={`tel:${borrower.phone}`}
            className="h-11 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground flex items-center justify-center gap-1.5"
          >
            <Phone className="w-4 h-4 text-[#0E4D45] dark:text-emerald-400" />
            <span>Call</span>
          </a>
          <a
            href={formatWhatsAppUrl(
              borrower.phone,
              `Hello ${borrower.firstName || borrower.name}, this is ${officerName} from Star Value.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="h-11 rounded-xl bg-[#129E79] hover:bg-[#0e8667] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onShare}
            className="h-11 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#0E4D45] dark:text-emerald-400" />
            <span>Share</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Link
          href={`/manager/apply?borrowerId=${borrower.id}`}
          className="h-12 rounded-2xl bg-[#0E4D45] hover:bg-[#0B3D37] text-white text-sm font-bold flex items-center justify-center gap-2"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Apply for loan</span>
        </Link>
        <Link
          href={`/manager/apply?borrowerId=${borrower.id}&new=1`}
          className="h-12 rounded-2xl border border-[#0E4D45]/25 bg-[#EEF3F1] hover:bg-[#e2ece8] text-[#0E4D45] text-sm font-bold flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add new loan</span>
        </Link>
      </div>
    </div>
  )
}
