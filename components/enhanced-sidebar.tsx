"use client"

import { useEffect } from "react"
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
  User,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/hooks/use-sidebar"

export interface NavItem {
  id: string
  label: string
  href: string
  icon: React.ComponentType<any>
  badge?: string
}

interface EnhancedSidebarProps {
  className?: string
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
  }
]

export function EnhancedSidebar({ className }: EnhancedSidebarProps) {
  const { isCollapsed, isMobileOpen, toggleCollapse, toggleMobile, closeMobile } = useSidebar()
  const pathname = usePathname()

  // Close mobile sidebar when route changes
  useEffect(() => {
    closeMobile()
  }, [pathname, closeMobile])

  const sidebarVariants = {
    expanded: { width: "240px" },
    collapsed: { width: "70px" }
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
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
          onClick={toggleCollapse}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white hidden md:block"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={toggleMobile}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white md:hidden"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={closeMobile}
              className={cn(
                "group flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 relative overflow-hidden",
                isActive
                  ? "bg-white/20 text-white shadow-lg"
                  : "text-white/80 hover:text-white hover:bg-white/10",
                isCollapsed && "justify-center"
              )}
              title={isCollapsed ? item.label : undefined}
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
                className="relative z-10 flex-shrink-0"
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
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "font-medium text-sm relative z-10 transition-all duration-200 whitespace-nowrap",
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
              {item.badge && !isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="ml-auto bg-white/20 text-white text-xs px-2 py-1 rounded-full flex-shrink-0"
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
          isCollapsed && "justify-center"
        )}>
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1 min-w-0"
              >
                <p className="text-white text-sm font-medium truncate">User</p>
                <p className="text-white/60 text-xs truncate">user@example.com</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!isCollapsed && (
            <Settings className="w-4 h-4 text-white/60 hover:text-white transition-colors flex-shrink-0" />
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleMobile}
        className="fixed top-4 left-4 z-50 p-3 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 md:hidden"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={closeMobile}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={cn(
              "fixed left-0 top-0 h-full bg-gradient-to-b from-purple-600 to-blue-500 shadow-2xl z-50 w-80 md:hidden",
              className
            )}
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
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
    </>
  )
}

// Layout component that uses the enhanced sidebar
export function EnhancedSidebarLayout({ 
  children, 
  className 
}: { 
  children: React.ReactNode
  className?: string 
}) {
  const { isCollapsed } = useSidebar()
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <EnhancedSidebar className={className} />
      
      <motion.main
        animate={{
          marginLeft: isCollapsed ? "70px" : "240px"
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="min-h-screen transition-all duration-300 ml-0 md:ml-60"
      >
        <div className="p-4 md:p-8 pt-20 md:pt-8">
          {children}
        </div>
      </motion.main>
    </div>
  )
}
