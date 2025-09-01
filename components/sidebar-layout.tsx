"use client"

import { useState, ReactNode, useEffect } from "react"
import { Sidebar } from "./sidebar"
import { motion } from "framer-motion"

interface SidebarLayoutProps {
  children: ReactNode
  className?: string
}

export function SidebarLayout({ children, className }: SidebarLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Check if we're on mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        defaultCollapsed={isSidebarCollapsed}
        className={className}
      />
      
      {/* Main Content */}
      <motion.main
        animate={{
          marginLeft: !isMobile ? (isSidebarCollapsed ? "70px" : "240px") : "0px"
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="min-h-screen transition-all duration-300 md:ml-60"
      >
        <div className="p-4 md:p-8 pt-20 md:pt-8">
          {children}
        </div>
      </motion.main>
    </div>
  )
}

// Alternative layout component without motion for better SSR compatibility
export function SimpleSidebarLayout({ children, className }: SidebarLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar className={className} />
      
      {/* Main Content */}
      <main className="flex-1 min-h-screen ml-0 md:ml-60 transition-all duration-300">
        <div className="p-4 md:p-8 pt-20 md:pt-8">
          {children}
        </div>
      </main>
    </div>
  )
}
