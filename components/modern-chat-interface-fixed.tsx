"use client"

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Send, 
  Menu, 
  Sparkles,
  MessageSquare,
  ArrowUp,
  Plus,
  User as UserIcon
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ChatSidebar } from "@/components/chat-sidebar"
import { ChatMessage } from "@/components/chat-message"
import { LoadingMessage } from "@/components/loading-message"
import { ChatAPIService, type ParsedMessage } from '@/lib/chat-api'
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { cn } from '@/lib/utils'

const welcomeMessage: ParsedMessage = {
  id: 0,
  type: 'assistant',
  content: "Hello! I'm your AI travel companion. I can help you plan amazing trips, answer travel questions, or just chat about destinations. What can I help you with today?",
  timestamp: new Date(),
  suggestions: [
    "Plan a 7-day trip to Japan for 2 people",
    "Weekend getaway to Paris under budget", 
    "Family vacation to Bali for 5 days",
    "Solo backpacking adventure in Thailand"
  ]
}

const examplePrompts = [
  "Plan a 7-day trip to Japan for 2 people",
  "Weekend getaway to Paris under budget",
  "Family vacation to Bali for 5 days", 
  "Solo backpacking adventure in Thailand",
  "Romantic honeymoon in Santorini",
  "Cultural tour of Rome for 4 days",
  "Business trip to Singapore",
  "Adventure hiking in Nepal"
]

export function ModernChatInterface() {
  const { user } = useGoogleAuth()
  const [messages, setMessages] = useState<ParsedMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true) // Default to open for desktop
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [hasActiveSession, setHasActiveSession] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  // Close sidebar on mobile by default
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) { // lg breakpoint
        setSidebarOpen(false)
      } else {
        setSidebarOpen(true)
      }
    }

    handleResize() // Call once on mount
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const createNewSession = async () => {
    try {
      const sessionId = ChatAPIService.generateSessionId()
      await ChatAPIService.createSession(sessionId)
      setActiveSessionId(sessionId)
      setMessages([welcomeMessage])
      setHasActiveSession(true)
      if (window.innerWidth < 1024) {
        setSidebarOpen(false)
      }
    } catch (error) {
      console.error('Failed to create new session:', error)
    }
  }

  const loadSession = async (sessionId: string) => {
    try {
      setMessages([])
      setIsLoading(true)
      
      const rawMessages = await ChatAPIService.getSessionMessages(sessionId)
      const parsedMessages = rawMessages.map(msg => ChatAPIService.parseMessage(msg))
      
      setMessages(parsedMessages)
      setActiveSessionId(sessionId)
      setHasActiveSession(true)
      if (window.innerWidth < 1024) {
        setSidebarOpen(false)
      }
    } catch (error) {
      console.error('Failed to load session:', error)
      setMessages([welcomeMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const sendMessage = async (messageText?: string) => {
    const text = messageText || inputValue.trim()
    if (!text) return

    // Create session if none exists
    let sessionId = activeSessionId
    if (!sessionId) {
      sessionId = ChatAPIService.generateSessionId()
      try {
        await ChatAPIService.createSession(sessionId)
        setActiveSessionId(sessionId)
        setHasActiveSession(true)
      } catch (error) {
        console.error('Failed to create session:', error)
        return
      }
    }

    // Add user message
    const userMessage: ParsedMessage = {
      id: Date.now(),
      type: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)

    try {
      // Send message to backend
      const response = await ChatAPIService.sendMessage(sessionId, text)
      const parsedResponse = ChatAPIService.parseMessage(response)
      
      setMessages(prev => [...prev, parsedResponse])
    } catch (error) {
      console.error('Failed to send message:', error)
      // Add error message
      const errorMessage: ParsedMessage = {
        id: Date.now() + 1,
        type: 'assistant',
        content: 'Sorry, I encountered an error while processing your message. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion)
    inputRef.current?.focus()
  }

  const handleExampleClick = (example: string) => {
    sendMessage(example)
  }

  // Show empty state if no active session
  const showEmptyState = !hasActiveSession || messages.length === 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <div className="flex h-screen">
        {/* Desktop Sidebar - Always visible on desktop */}
        <div className="hidden lg:block w-80 flex-shrink-0">
          <ChatSidebar
            isOpen={true}
            onToggle={() => {}} // No toggle needed for desktop
            activeSessionId={activeSessionId}
            onSessionSelect={loadSession}
            onNewSession={createNewSession}
          />
        </div>

        {/* Mobile Sidebar */}
        <ChatSidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          activeSessionId={activeSessionId}
          onSessionSelect={loadSession}
          onNewSession={createNewSession}
          className="lg:hidden"
        />

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-white/80 backdrop-blur-sm border-b border-purple-200/50 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">TravelMate AI</h1>
                  <p className="text-xs text-gray-500">Your AI travel companion</p>
                </div>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-3">
              <Button
                onClick={createNewSession}
                size="sm"
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white hidden sm:flex"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
              
              {/* User Info */}
              {user && (
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user.picture} alt={user.name} />
                    <AvatarFallback>
                      <UserIcon className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chat Content */}
          <div className="flex-1 flex flex-col">
            {showEmptyState ? (
              /* Empty State */
              <div className="flex-1 flex items-center justify-center p-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center max-w-2xl mx-auto"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Welcome to TravelMate AI
                  </h2>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Your intelligent travel companion is here to help you plan amazing trips, 
                    discover new destinations, and answer all your travel questions.
                  </p>
                  
                  {/* Example Prompts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                    {examplePrompts.slice(0, 4).map((prompt, index) => (
                      <motion.div
                        key={prompt}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Button
                          variant="outline"
                          onClick={() => handleExampleClick(prompt)}
                          className="w-full p-4 h-auto text-left justify-start hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 hover:border-purple-200 transition-all duration-300"
                        >
                          <MessageSquare className="w-4 h-4 mr-3 text-purple-500 flex-shrink-0" />
                          {prompt}
                        </Button>
                      </motion.div>
                    ))}
                  </div>

                  {/* Input Box */}
                  <div className="relative max-w-xl mx-auto">
                    <Input
                      ref={inputRef}
                      placeholder="Ask me anything about travel..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pr-12 h-12 rounded-full border-purple-200 focus:border-purple-400 focus:ring-purple-200"
                    />
                    <Button
                      onClick={() => sendMessage()}
                      disabled={!inputValue.trim() || isLoading}
                      size="sm"
                      className="absolute right-1 top-1 h-10 w-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              </div>
            ) : (
              /* Active Chat */
              <>
                {/* Messages */}
                <ScrollArea className="flex-1">
                  <div className="max-w-4xl mx-auto">
                    <AnimatePresence>
                      {messages.map((message, index) => (
                        <ChatMessage
                          key={message.id}
                          message={message}
                          onSuggestionClick={handleSuggestionClick}
                          isLast={index === messages.length - 1}
                        />
                      ))}
                    </AnimatePresence>
                    
                    {isLoading && <LoadingMessage />}
                    
                    <div ref={messagesEndRef} className="h-4" />
                  </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="border-t border-purple-200/50 bg-white/80 backdrop-blur-sm p-4">
                  <div className="max-w-4xl mx-auto">
                    <div className="relative">
                      <Input
                        ref={inputRef}
                        placeholder="Type your message..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={isLoading}
                        className="pr-12 h-12 rounded-xl border-purple-200 focus:border-purple-400 focus:ring-purple-200"
                      />
                      <Button
                        onClick={() => sendMessage()}
                        disabled={!inputValue.trim() || isLoading}
                        size="sm"
                        className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      Press Enter to send, Shift+Enter for new line
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
