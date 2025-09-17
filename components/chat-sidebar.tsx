"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Plus, 
  MessageSquare, 
  MoreVertical, 
  Trash2, 
  X,
  Menu
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ChatAPIService, type ChatSession } from '@/lib/chat-api'
import { cn } from '@/lib/utils'

interface ChatSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  activeSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewSession: () => void;
  className?: string;
  refreshTrigger?: number; // Add refresh trigger
}

export function ChatSidebar({
  isOpen,
  onToggle,
  activeSessionId,
  onSessionSelect,
  onNewSession,
  className,
  refreshTrigger = 0
}: ChatSidebarProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteSession, setDeleteSession] = useState<ChatSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadSessions()
  }, [refreshTrigger]) // React to refresh trigger changes

  const loadSessions = async () => {
    try {
      setLoading(true)
      const userSessions = await ChatAPIService.getUserConversations()
      setSessions(userSessions.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ))
    } catch (error) {
      console.error('Failed to load sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteSession = async () => {
    if (!deleteSession) return

    try {
      setDeleting(true)
      await ChatAPIService.deleteSession(deleteSession.sessionId)
      setSessions(prev => prev.filter(s => s.id !== deleteSession.id))
      
      // If we're deleting the active session, create a new one
      if (activeSessionId === deleteSession.sessionId) {
        onNewSession()
      }
    } catch (error) {
      console.error('Failed to delete session:', error)
    } finally {
      setDeleting(false)
      setDeleteSession(null)
    }
  }

  const formatSessionTime = (createdAt: string) => {
    return ChatAPIService.formatTimestamp(new Date(createdAt))
  }

  const getSessionTitle = (session: ChatSession) => {
    // For now, use a generic title. In a full implementation,
    // you'd fetch the first message to generate a title
    return `Chat ${session.id}`
  }

  const sidebarVariants = {
    open: {
      x: 0,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30
      }
    },
    closed: {
      x: "-100%",
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30
      }
    }
  }

  const sessionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30
      }
    }
  }

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onToggle}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        variants={sidebarVariants}
        animate={isOpen ? "open" : "closed"}
        className={cn(
          "fixed left-0 w-80 bg-gradient-to-b from-white/95 via-purple-50/80 to-blue-50/80 backdrop-blur-xl border-r border-purple-200/50 z-50",
          // Mobile: full height from top, Desktop: account for navbar
          "top-0 h-full lg:top-16 lg:h-[calc(100vh-4rem)]",
          // Desktop: relative positioning, full height with flex column
          "lg:relative lg:z-10 lg:left-auto lg:translate-x-0 lg:flex lg:flex-col lg:top-0 lg:h-full",
          "shadow-xl lg:shadow-none",
          className
        )}
      >
        {/* Fixed Header Section */}
        <div className="flex items-center justify-between p-6 border-b border-purple-200/50 flex-shrink-0 bg-gradient-to-r from-purple-50/50 to-blue-50/50">
          <div className="flex items-center gap-3">
            <motion.div 
              className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.1, rotate: 10 }}
              transition={{ duration: 0.2 }}
            >
              <MessageSquare className="w-5 h-5 text-white" />
            </motion.div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Chat Sessions</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="lg:hidden hover:bg-purple-100 rounded-xl"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Fixed New Session Button */}
        <div className="p-4 flex-shrink-0">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              onClick={onNewSession}
              className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl h-12 text-lg font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Chat
            </Button>
          </motion.div>
        </div>

        {/* Scrollable Sessions List - this is the only scrollable part */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4">
            <div className="space-y-2">
              {loading ? (
                // Loading skeleton
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3 rounded-xl bg-gray-100 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))
              ) : sessions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No chat sessions yet</p>
                  <p className="text-xs mt-1">Start a new conversation!</p>
                </div>
              ) : (
                sessions.map((session, index) => (
                  <motion.div
                    key={session.id}
                    variants={sessionVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: index * 0.1 }}
                    className={cn(
                      "group relative p-3 rounded-xl cursor-pointer transition-all duration-300",
                      "hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50",
                      "hover:shadow-md hover:scale-[1.02]",
                      activeSessionId === session.sessionId
                        ? "bg-gradient-to-r from-purple-200 via-pink-100 to-blue-200 shadow-lg ring-2 ring-purple-300 border border-purple-300/30"
                        : "bg-gray-50/50 hover:bg-white/80"
                    )}
                    onClick={() => onSessionSelect(session.sessionId)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {getSessionTitle(session)}
                        </h3>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-gray-500">
                            {formatSessionTime(session.createdAt)}
                          </p>
                          <span className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded-full">
                            {session.messageCount} msg{session.messageCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                      
                      {/* More Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 p-1 h-auto"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation()
                              setDeleteSession(session)
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Fixed Footer */}
        <div className="p-4 border-t border-purple-200/50 flex-shrink-0">
          <p className="text-xs text-gray-400 text-center">
            TravelMate AI Chat
          </p>
        </div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteSession} onOpenChange={() => setDeleteSession(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this chat session? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSession}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
