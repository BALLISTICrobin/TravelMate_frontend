import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { StickyChat } from "@/components/sticky-chat"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Trip.AI - AI-Powered Travel Planner",
  description:
    "Your intelligent travel companion. Plan perfect trips with AI-powered itineraries, real-time recommendations, and seamless travel management.",
  generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning={true}>
        <Navigation />
        <main className="min-h-screen">{children}</main>
        <StickyChat />
        <Toaster />
      </body>
    </html>
  )
}