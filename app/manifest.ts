import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Star Value | Kenyan Lending & M-Pesa Credit",
    short_name: "Star Value",
    description:
      "Mobile-first Kenyan lending platform for admins, loan managers, and borrowers with M-Pesa Daraja repayments and performance rankings.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#0B1F3A",
    theme_color: "#0B1F3A",
    categories: ["finance", "business"],
    icons: [
      {
        src: "/pwa-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
