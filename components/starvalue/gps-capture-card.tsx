"use client"

import React, { useState } from "react"
import { Loader2, MapPin, Navigation } from "lucide-react"
import { toast } from "sonner"
import type { GpsPoint } from "@/lib/starvalue/types"

interface GpsCaptureCardProps {
  title: string
  description: string
  buttonLabel: string
  value: GpsPoint | null
  onChange: (point: GpsPoint) => void
  landmark?: string
  onLandmarkChange?: (val: string) => void
  darkHeader?: boolean
  footnote?: string
}

export function GpsCaptureCard({
  title,
  description,
  buttonLabel,
  value,
  onChange,
  landmark,
  onLandmarkChange,
  darkHeader = false,
  footnote,
}: GpsCaptureCardProps) {
  const [capturing, setCapturing] = useState(false)

  const handleCapture = () => {
    setCapturing(true)
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      onChange({
        lat: -1.286389,
        lng: 36.817223,
        accuracyMeters: 25,
        capturedAt: new Date().toISOString(),
      })
      toast.success("GPS coordinates captured (preview fallback).")
      setCapturing(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracyMeters: Math.round(pos.coords.accuracy),
          capturedAt: new Date().toISOString(),
        })
        toast.success("Device GPS location captured.")
        setCapturing(false)
      },
      () => {
        toast.error("Location access blocked. Enable GPS permissions and try again.")
        setCapturing(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div
        className={`p-4 space-y-2 ${
          darkHeader
            ? "bg-gradient-to-br from-[#0B3530] to-[#125A50] text-white"
            : "bg-card text-foreground"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              darkHeader ? "bg-white/15 text-emerald-200" : "bg-[#0E4D45]/10 text-[#0E4D45]"
            }`}
          >
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-sm font-bold leading-snug">{title}</h3>
            <p
              className={`text-xs mt-0.5 leading-snug ${
                darkHeader ? "text-emerald-50/85" : "text-muted-foreground"
              }`}
            >
              {description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCapture}
          disabled={capturing}
          className={`mt-2 h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 ${
            darkHeader
              ? "bg-[#129E79] hover:bg-[#0f8a69] text-white"
              : "w-full bg-[#0E4D45] hover:bg-[#0b3e37] text-white"
          }`}
        >
          {capturing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          <span>{capturing ? "Capturing GPS..." : buttonLabel}</span>
        </button>
      </div>

      <div className="p-4 space-y-3 bg-card">
        <div className="text-xs tabular-nums">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Coordinates
          </p>
          {value ? (
            <p className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
              {value.lat.toFixed(6)}, {value.lng.toFixed(6)}{" "}
              {value.accuracyMeters ? `(accuracy ${value.accuracyMeters}m)` : ""}
            </p>
          ) : (
            <p className="text-muted-foreground mt-0.5">No GPS location captured yet.</p>
          )}
        </div>

        {onLandmarkChange !== undefined && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-muted-foreground">
                Location Description / Landmark
              </label>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {(landmark || "").length}/500
              </span>
            </div>
            <textarea
              rows={2}
              maxLength={500}
              value={landmark || ""}
              onChange={(e) => onLandmarkChange(e.target.value)}
              placeholder="e.g. Opposite main stage, green gate near matatu terminus"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#0E4D45]/25"
            />
          </div>
        )}

        {footnote && <p className="text-[11px] text-muted-foreground">{footnote}</p>}
      </div>
    </div>
  )
}
