import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import { Toaster } from "@/components/ui/toaster";
import { GoogleAuthProvider } from "@/hooks/GoogleAuthProvider";
import { AuthModal } from "@/components/auth/sign-in-modal";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Trip.AI - AI-Powered Travel Planner",
  description:
    "Your intelligent travel companion. Plan perfect trips with AI-powered itineraries, real-time recommendations, and seamless travel management.",
  generator: 'v0.dev'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* --- THIS IS THE SECTION TO ADD THE CSS LINK --- */}
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      {/* ----------------------------------------------- */}
      <body className={inter.className} suppressHydrationWarning={true}>
        <GoogleAuthProvider>
          <Navigation />
          <AuthModal />
          <main className="min-h-screen">{children}</main>
          <Toaster />
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
