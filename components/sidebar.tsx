"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Menu, 
  X, 
  Home, 
  Calendar, 
  Camera, 
  Search, 
  Map, 
  CloudDrizzle, 
  Upload,
  BookOpen,
  BarChart3,
  Settings,
  User
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface NavItem {
  id: string
  label: string
  href: string
  icon: React.ComponentType<any>
  badge?: string
}

interface SidebarProps {
  className?: string
  defaultCollapsed?: boolean
}

const navigationItems: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home
  },
  {
    id: "chat",
    label: "Plan Trip",
    href: "/chat",
    icon: Calendar
  },
  {
    id: "photobook",
    label: "Create Photobook",
    href: "/photobook",
    icon: BookOpen
  },
  {
    id: "image-search",
    label: "Image Search",
    href: "/image-search",
    icon: Search
  },
  {
    id: "crime-heatmap",
    label: "Crime Heatmap",
    href: "/crime-heatmap",
    icon: Map
  },
  {
    id: "disaster-risk",
    label: "Disaster Risk",
    href: "/disaster_forecaster",
    icon: CloudDrizzle
  },
  {
    id: "upload-media",
    label: "Upload Media",
    href: "/vlog_gen",
    icon: Upload
  },
  {
    id: "gallery",
    label: "Gallery",
    href: "/gallery",
    icon: Camera
  },
  {
    id: "analytics",
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3
  }
]

export function Sidebar({ className, defaultCollapsed = false }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)
  const [isMobile, setIsMobile] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      if (window.innerWidth >= 768) {
        setIsMobileOpen(false)
      }
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Close mobile sidebar when route changes
  useEffect(() => {
    setIsMobileOpen(false)
  }, [pathname])

  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileOpen(!isMobileOpen)
    } else {
      setIsCollapsed(!isCollapsed)
    }
  }

  const closeMobileSidebar = () => {
    if (isMobile) {
      setIsMobileOpen(false)
    }
  }

  const sidebarVariants = {
    expanded: {
      width: isMobile ? "280px" : "240px"
    },
    collapsed: {
      width: "70px"
    }
  }

  const mobileOverlayVariants = {
    visible: {
      opacity: 1
    },
    hidden: {
      opacity: 0
    }
  }

  const mobileSidebarVariants = {
    open: {
      x: 0
    },
    closed: {
      x: "-100%"
    }
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <AnimatePresence mode="wait">
          {(!isCollapsed || isMobile) && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex items-center space-x-3"
            >
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="text-white font-semibold text-lg">Trip.AI</span>
            </motion.div>
          )}
        </AnimatePresence>
        
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
        >
          {isMobile ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={closeMobileSidebar}
              className={cn(
                "group flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 relative overflow-hidden",
                isActive
                  ? "bg-white/20 text-white shadow-lg"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 rounded-xl"
                  transition={{ duration: 0.2 }}
                />
              )}
              
              {/* Icon */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="relative z-10"
              >
                <Icon className={cn(
                  "w-5 h-5 transition-all duration-200",
                  isActive 
                    ? "text-white drop-shadow-lg" 
                    : "text-white/80 group-hover:text-white group-hover:drop-shadow-lg"
                )} />
              </motion.div>
              
              {/* Label */}
              <AnimatePresence mode="wait">
                {(!isCollapsed || isMobile) && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "font-medium text-sm relative z-10 transition-all duration-200",
                      isActive 
                        ? "text-white font-semibold" 
                        : "text-white/80 group-hover:text-white"
                    )}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              
              {/* Badge */}
              {item.badge && (!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="ml-auto bg-white/20 text-white text-xs px-2 py-1 rounded-full"
                >
                  {item.badge}
                </motion.span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className={cn(
          "flex items-center space-x-3 p-3 rounded-xl hover:bg-white/10 transition-colors cursor-pointer",
          isCollapsed && !isMobile ? "justify-center" : ""
        )}>
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {(!isCollapsed || isMobile) && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1"
              >
                <p className="text-white text-sm font-medium">User</p>
                <p className="text-white/60 text-xs">user@example.com</p>
              </motion.div>
            )}
          </AnimatePresence>
          {(!isCollapsed || isMobile) && (
            <Settings className="w-4 h-4 text-white/60 hover:text-white transition-colors" />
          )}
        </div>
      </div>
    </div>
  )

  if (isMobile) {
    return (
      <>
        {/* Mobile Toggle Button */}
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-3 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile Overlay */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              variants={mobileOverlayVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={closeMobileSidebar}
            />
          )}
        </AnimatePresence>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.aside
              variants={mobileSidebarVariants}
              initial="closed"
              animate="open"
              exit="closed"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className={cn(
                "fixed left-0 top-0 h-full bg-gradient-to-b from-purple-600 to-blue-500 shadow-2xl z-50 w-80",
                className
              )}
            >
              <SidebarContent />
            </motion.aside>
          )}
        </AnimatePresence>
      </>
    )
  }

  return (
    <motion.aside
      variants={sidebarVariants}
      animate={isCollapsed ? "collapsed" : "expanded"}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={cn(
        "fixed left-0 top-0 h-screen bg-gradient-to-b from-purple-600 to-blue-500 shadow-2xl z-40 hidden md:block",
        "rounded-r-2xl overflow-hidden",
        className
      )}
    >
      <SidebarContent />
    </motion.aside>
  )
}

// Toggle button for desktop (optional - can be placed in header)
export function SidebarToggle({ 
  isCollapsed, 
  onToggle 
}: { 
  isCollapsed: boolean
  onToggle: () => void 
}) {
  return (
    <button
      onClick={onToggle}
      className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden md:flex items-center justify-center"
    >
      <Menu className="w-5 h-5" />
    </button>
  )
}
