"use client"

import { useState } from "react"
import { Download, Share, Smartphone, X } from "lucide-react"
import { usePWAInstall } from "@/hooks/use-pwa-install"

interface PWAInstallButtonProps {
  variant?: "button" | "banner" | "menu"
  className?: string
}

export function PWAInstallButton({
  variant = "button",
  className = "",
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall()
  const [showIOSGuide, setShowIOSGuide] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  if (isInstalled || dismissed) return null

  const canPrompt = isInstallable || isIOS

  const triggerInstall = async () => {
    if (isInstallable) {
      await install()
    } else {
      setShowIOSGuide(true)
    }
  }

  return (
    <>
      {variant === "banner" && canPrompt && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/80 dark:bg-emerald-950/40 px-4 py-3 ${className}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0B1F3A] flex items-center justify-center shrink-0">
              <img
                src="/pwa-192x192.png"
                alt="Star Value"
                className="w-6 h-6 rounded"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground leading-tight">
                Install Star Value
              </p>
              <p className="text-xs text-muted-foreground leading-tight mt-0.5 truncate">
                {isIOS
                  ? "Add to iPhone home screen for instant access"
                  : "Fast mobile access and offline readiness"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={triggerInstall}
              className="h-9 px-3 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss install banner"
              className="h-9 w-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {variant === "menu" && (
        <button
          type="button"
          onClick={triggerInstall}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer whitespace-nowrap ${className}`}
        >
          {isIOS ? <Smartphone className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
          <span>Install Star Value App</span>
        </button>
      )}

      {variant === "button" && canPrompt && (
        <button
          type="button"
          onClick={triggerInstall}
          className={`inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${className}`}
        >
          {isIOS ? <Smartphone className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
          <span>Install App</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl bg-card border border-border p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground font-display">
                  Add Star Value to Home Screen
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Quick two-step install on Safari or Chrome mobile.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close instructions"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-foreground">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 tabular-nums">
                  1
                </span>
                <span>
                  Tap the{" "}
                  <span className="inline-flex items-center gap-1 font-semibold">
                    Share <Share className="w-3.5 h-3.5 inline" />
                  </span>{" "}
                  button in your browser bar (or menu on Android Chrome).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 tabular-nums">
                  2
                </span>
                <span>
                  Scroll and tap <strong>Add to Home Screen</strong> or{" "}
                  <strong>Install app</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full h-11 rounded-xl bg-[#0B1F3A] dark:bg-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
