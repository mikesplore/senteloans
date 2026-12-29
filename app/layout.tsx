import type React from "react"
import type { Metadata, Viewport } from "next"
import { Toaster } from "sonner"
import "./globals.css"
import { PWARegister } from "@/components/pwa-register"
import { OfflineIndicator } from "@/components/offline-indicator"

export const viewport: Viewport = {
  themeColor: "#0B1F3A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export const metadata: Metadata = {
  title: "Star Value | Kenyan Lending & M-Pesa Credit",
  description:
    "Mobile-first Kenyan lending platform for admins, loan managers, and borrowers with M-Pesa Daraja repayments and live performance rankings.",
  applicationName: "Star Value",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Star Value",
  },
  openGraph: {
    title: "Star Value | Kenyan Lending & M-Pesa Credit",
    description:
      "Mobile-first Kenyan lending platform for admins, loan managers, and borrowers with M-Pesa Daraja repayments and live performance rankings.",
    type: "website",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="light">
      <body className="font-sans antialiased bg-background text-foreground">
        <OfflineIndicator />
        <PWARegister />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  )
}
