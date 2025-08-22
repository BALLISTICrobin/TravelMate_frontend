"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Menu, Calendar, Camera, Map } from "lucide-react"
import { useState } from "react"
import { GoogleSignInButton } from "@/components/googleAuth/google-sign-in-button"
import { UserMenu } from "@/components/googleAuth/user-menu"
import { useGoogleAuth } from "@/hooks/use-google-auth"


export function Navigation() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const { isSignedIn } = useGoogleAuth()

  const navItems = [
    { href: "/", label: "Home", icon: null },
    { href: "/chat", label: "Plan Trip", icon: Calendar },
    { href: "/photobook", label: "Create Photobook", icon: Camera },
    { href: "/image-search", label: "Image Search", icon: Camera },
    { href: "/crime-heatmap", label: "Crime Heatmap", icon: Map },
    // { href: "/", label: "Home" },
    { href: "/features", label: "Features" },
    // { href: "/chat", label: "Plan Trip" },
    { href: "/gallery", label: "Inspiration" },
    { href: "/vlog_gen", label: "Upload Media" },
  ]

  return (
    <>
      {/* Main Navigation */}
      <nav className="bg-white/95 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Trip.AI
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      flex items-center space-x-2 px-4 py-2 rounded-full font-medium transition-all duration-200
                      ${pathname === item.href 
                        ? "bg-blue-100 text-blue-700 shadow-sm" 
                        : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                      }
                    `}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* Auth Section */}
            <div className="flex items-center space-x-4">
              {isSignedIn ? (
                <UserMenu />
              ) : (
                <GoogleSignInButton 
                  variant="outline" 
                  size="sm"
                  className="hidden sm:flex border-blue-200 hover:border-blue-300 hover:bg-blue-50 text-gray-700 rounded-full px-6"
                />
              )}

              {/* Mobile menu button */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden rounded-full" 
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
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`
                        flex items-center space-x-2 py-2 font-medium transition-colors duration-200
                        ${pathname === item.href ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}
                      `}
                      onClick={() => setIsOpen(false)}
                    >
                      {Icon && <Icon className="w-4 h-4" />}
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
                
                {/* Mobile Sign In Button */}
                {!isSignedIn && (
                  <div className="pt-3 border-t border-gray-100">
                    <GoogleSignInButton 
                      variant="outline" 
                      size="sm"
                      className="w-full border-blue-200 hover:border-blue-300 hover:bg-blue-50 text-gray-700 rounded-full"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  )
}