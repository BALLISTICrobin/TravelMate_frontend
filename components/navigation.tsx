"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { useState } from "react"
import { GoogleSignInButton } from "@/components/googleAuth/google-sign-in-button"
import { UserMenu } from "@/components/googleAuth/user-menu"
import { useGoogleAuth } from "@/hooks/use-google-auth"

export function Navigation() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const { isSignedIn } = useGoogleAuth() // ✅ Actually use the hook

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/features", label: "Features" },
    { href: "/chat", label: "Plan Trip" },
    { href: "/gallery", label: "Inspiration" },
    { href: "/photobook/overview", label: "Photobooks" },
    { href: "/photobook", label: "Create Photobook" },
  ]

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <span className="text-2xl font-bold text-blue-600">Trip.AI</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`font-medium transition-colors duration-200 ${
                  pathname === item.href ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Auth Section - ✅ This is the key change */}
          <div className="flex items-center space-x-4">
            {isSignedIn ? (
              <UserMenu />
            ) : (
              <GoogleSignInButton 
                variant="outline" 
                size="sm"
                className="hidden sm:flex border-teal-200 hover:border-teal-300 hover:bg-teal-50 text-gray-700"
              />
            )}

            {/* Mobile menu button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden" 
              onClick={() => setIsOpen(!isOpen)}
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <div className="space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block py-2 font-medium transition-colors duration-200 ${
                    pathname === item.href ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              
              {/* Mobile Sign In Button */}
              {!isSignedIn && (
                <div className="pt-3 border-t border-gray-100">
                  <GoogleSignInButton 
                    variant="outline" 
                    size="sm"
                    className="w-full border-teal-200 hover:border-teal-300 hover:bg-teal-50 text-gray-700"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}