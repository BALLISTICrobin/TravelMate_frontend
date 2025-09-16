"use client"

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { EnhancedLoadingMessage } from "@/components/enhanced-loading-message"
import { ChatAPIService, type ParsedMessage } from '@/lib/chat-api'
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { cn } from '@/lib/utils'
import { uploadToImgBB } from '@/lib/image-upload'
import { useToast } from '@/hooks/use-toast'
import { Paperclip, X } from 'lucide-react'

const welcomeMessage: ParsedMessage = {
  id: 0,
  type: 'assistant',
  content: "Hello! I'm your AI travel companion. I can help you plan amazing trips, answer travel questions, or just chat about destinations. What can I help you with today?",
  timestamp: new Date(),
  suggestions: [
    "Show demo itinerary",
    "Plan a 7-day trip to Japan for 2 people",
    "Weekend getaway to Paris under budget", 
    "Family vacation to Bali for 5 days",
    "Solo backpacking adventure in Thailand"
  ]
}

const examplePrompts = [
  "Show demo itinerary",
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
  const { toast } = useToast()
  const [messages, setMessages] = useState<ParsedMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true) // Default to open for desktop
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [hasActiveSession, setHasActiveSession] = useState(false)
  const [backendStatus, setBackendStatus] = useState<'online' | 'offline' | 'unknown'>('unknown')
  const [attachedImageUrls, setAttachedImageUrls] = useState<string[]>([])
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [sidebarRefreshTrigger, setSidebarRefreshTrigger] = useState(0)
  const [typingText, setTypingText] = useState("")
  const [currentTypingIndex, setCurrentTypingIndex] = useState(0)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Check for return session ID from URL params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const sessionParam = urlParams.get('session')
      if (sessionParam) {
        // Remove the session param from URL
        window.history.replaceState({}, '', '/chat')
        // Load the specific session
        loadSession(sessionParam)
      }
    }
  }, [])

  // Store active session ID in sessionStorage
  useEffect(() => {
    if (activeSessionId) {
      sessionStorage.setItem('activeSessionId', activeSessionId)
    }
  }, [activeSessionId])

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

  // Check backend status
  useEffect(() => {
    const checkBackendStatus = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'}/api/chat/conversations`, {
          method: 'GET',
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        setBackendStatus(response.ok ? 'online' : 'offline');
      } catch (error) {
        setBackendStatus('offline');
      }
    };

    checkBackendStatus();
    // Check every 30 seconds
    const interval = setInterval(checkBackendStatus, 30000);
    return () => clearInterval(interval);
  }, [])

  // Typing animation effect
  useEffect(() => {
    const placeholderTexts = [
      "Ask me anything about travel...",
      "Plan your perfect trip...",
      "Discover amazing destinations...",
      "Get travel recommendations...",
      "Find the best hotels and flights..."
    ]
    
    let currentTextIndex = 0
    let currentCharIndex = 0
    let isDeleting = false
    
    const typeText = () => {
      const currentText = placeholderTexts[currentTextIndex]
      const cursor = "|"
      
      if (!isDeleting) {
        setTypingText(currentText.substring(0, currentCharIndex + 1) + cursor)
        currentCharIndex++
        
        if (currentCharIndex === currentText.length) {
          setTimeout(() => {
            isDeleting = true
            typeText()
          }, 2000) // Pause at end
          return
        }
      } else {
        setTypingText(currentText.substring(0, currentCharIndex - 1) + cursor)
        currentCharIndex--
        
        if (currentCharIndex === 0) {
          isDeleting = false
          currentTextIndex = (currentTextIndex + 1) % placeholderTexts.length
        }
      }
      
      setTimeout(typeText, isDeleting ? 50 : 100)
    }
    
    typeText()
  }, [])

  const createNewSession = async () => {
    try {
      const sessionId = ChatAPIService.generateSessionId()
      await ChatAPIService.createSession(sessionId)
      setActiveSessionId(sessionId)
      setMessages([welcomeMessage])
      setHasActiveSession(true)
      setSidebarRefreshTrigger(prev => prev + 1) // Trigger sidebar refresh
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
    const baseText = messageText || inputValue.trim()
    
    // Prepare backend text with image URLs (for API)
    let backendText = baseText
    if (attachedImageUrls.length > 0) {
      const imageUrlsText = `user uploaded images [${attachedImageUrls.join(', ')}]`
      backendText = baseText ? `${baseText} ${imageUrlsText}` : imageUrlsText
    }
    
    // Prepare display text (without image URLs for frontend display)
    const displayText = baseText || (attachedImageUrls.length > 0 ? "" : "")
    
    if (!backendText) return
    if (isUploadingImage) return

    // Create session if none exists
    let sessionId = activeSessionId
    if (!sessionId) {
      sessionId = ChatAPIService.generateSessionId()
      try {
        await ChatAPIService.createSession(sessionId)
        setActiveSessionId(sessionId)
        setHasActiveSession(true)
        setSidebarRefreshTrigger(prev => prev + 1) // Trigger sidebar refresh
      } catch (error) {
        console.error('Failed to create session:', error)
        return
      }
    }

    // Add user message (with display text only)
    const userMessage: ParsedMessage = {
      id: Date.now(),
      type: 'user',
      content: displayText,
      timestamp: new Date(),
      attachedImages: attachedImageUrls.length > 0 ? attachedImageUrls : undefined
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setAttachedImageUrls([])
    setIsLoading(true)

    try {
      // Send message to backend (with image URLs)
      const response = await ChatAPIService.sendMessage(sessionId, backendText)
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

  const handleAttachClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    
    try {
      setIsUploadingImage(true)
      toast({ 
        title: `Uploading ${files.length} image${files.length > 1 ? 's' : ''}…`, 
        description: 'Please wait while we upload your images.' 
      })
      
      // Ensure upload helper finds a token
      if (typeof window !== 'undefined') {
        const existing = localStorage.getItem('tripai_user')
        if (!existing) {
          const authToken = localStorage.getItem('authToken') || 'dev-token'
          localStorage.setItem('tripai_user', JSON.stringify({ token: authToken }))
        }
      }
      
      // Upload all files
      const uploadPromises = files.map(file => uploadToImgBB(file))
      const results = await Promise.all(uploadPromises)
      
      // Check for any failures
      const failedUploads = results.filter(result => !result.success)
      if (failedUploads.length > 0) {
        throw new Error(`Failed to upload ${failedUploads.length} image${failedUploads.length > 1 ? 's' : ''}`)
      }
      
      // Extract successful URLs
      const newUrls = results.map(result => result.url).filter(Boolean) as string[]
      setAttachedImageUrls(prev => [...prev, ...newUrls])
      
      toast({ 
        title: `${newUrls.length} image${newUrls.length > 1 ? 's' : ''} attached`, 
        description: 'Your images are ready to send.' 
      })
    } catch (err) {
      console.error('Image upload failed:', err)
      toast({ 
        title: 'Upload failed', 
        description: err instanceof Error ? err.message : 'Could not upload images', 
        variant: 'destructive' 
      })
    } finally {
      setIsUploadingImage(false)
      // Reset file input to allow re-upload of same file
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const removeAttachment = (indexToRemove?: number) => {
    if (indexToRemove !== undefined) {
      // Remove specific image
      setAttachedImageUrls(prev => prev.filter((_, index) => index !== indexToRemove))
    } else {
      // Remove all images
      setAttachedImageUrls([])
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
    <div className="h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex overflow-hidden">
      {/* Desktop Sidebar - Always visible on desktop */}
      <div className="hidden lg:flex w-80 flex-shrink-0 h-full">
        <ChatSidebar
          isOpen={true}
          onToggle={() => {}} // No toggle needed for desktop
          activeSessionId={activeSessionId}
          onSessionSelect={loadSession}
          onNewSession={createNewSession}
          refreshTrigger={sidebarRefreshTrigger}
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
        refreshTrigger={sidebarRefreshTrigger}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden h-full">
        {/* Fixed Header */}
        <div className="bg-gradient-to-r from-white/90 via-purple-50/80 to-blue-50/80 backdrop-blur-sm border-b border-purple-200/50 p-4 flex items-center justify-between flex-shrink-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden hover:bg-purple-100 rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <motion.div 
                className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 flex items-center justify-center shadow-lg"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">TravelMate AI</h1>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600 font-medium">Your AI travel companion</p>
                  <motion.div 
                    className={`w-3 h-3 rounded-full ${
                      backendStatus === 'online' ? 'bg-green-500' : 
                      backendStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500'
                    } shadow-sm`} 
                    title={`Backend ${backendStatus}`}
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={createNewSession}
                size="sm"
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white hidden sm:flex shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
            </motion.div>
            
            {/* User Info */}
            {user && (
              <motion.div 
                className="flex items-center gap-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Avatar className="w-10 h-10 ring-2 ring-purple-200 shadow-md">
                  <AvatarImage src={user.picture || user.profile_picture} alt={user.name} />
                  <AvatarFallback className="bg-gradient-to-br from-purple-400 to-blue-400 text-white">
                    <UserIcon className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block">
                  <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-600">{user.email}</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Chat Content Area - Flexible */}
        <div className="flex-1 flex flex-col min-h-0">
          {showEmptyState ? (
            /* Empty State */
            <div className="flex-1 overflow-y-auto">
              <div className="flex items-center justify-center min-h-full p-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center max-w-2xl mx-auto"
                >
                  <motion.div
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 flex items-center justify-center mx-auto mb-6 shadow-xl"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
                  >
                    <Sparkles className="w-10 h-10 text-white" />
                  </motion.div>
                  <motion.h2 
                    className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    Welcome to TravelMate AI
                  </motion.h2>
                  <motion.p 
                    className="text-gray-600 mb-8 leading-relaxed text-lg"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    Your intelligent travel companion is here to help you plan amazing trips, 
                    discover new destinations, and answer all your travel questions.
                  </motion.p>
                  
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

                  {/* Enhanced Input Box for Empty State */}
                  <motion.div 
                    className="relative max-w-4xl mx-auto"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ 
                      opacity: 1, 
                      y: [0, -5, 0]
                    }}
                    transition={{ 
                      opacity: { duration: 0.5, delay: 0.6 },
                      y: {
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }
                    }}
                  >
                    <div className="relative">
                      {/* Animated border effect */}
                      <motion.div 
                        className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-2xl p-1 shadow-2xl"
                        animate={{
                          boxShadow: [
                            "0 20px 25px -5px rgba(168, 85, 247, 0.4), 0 10px 10px -5px rgba(168, 85, 247, 0.1)",
                            "0 20px 25px -5px rgba(236, 72, 153, 0.4), 0 10px 10px -5px rgba(236, 72, 153, 0.1)",
                            "0 20px 25px -5px rgba(59, 130, 246, 0.4), 0 10px 10px -5px rgba(59, 130, 246, 0.1)",
                            "0 20px 25px -5px rgba(168, 85, 247, 0.4), 0 10px 10px -5px rgba(168, 85, 247, 0.1)"
                          ]
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        <div className="h-full w-full bg-white rounded-2xl"></div>
                      </motion.div>
                      
                      {/* Input container */}
                      <div className="relative bg-white rounded-2xl p-2">
                        {/* Hidden file input */}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleFileChange}
                        />
                        <Input
                          ref={inputRef}
                          placeholder={typingText}
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyPress={handleKeyPress}
                          className="pl-16 pr-16 h-16 rounded-xl border-0 focus:ring-4 focus:ring-purple-200/50 bg-gray-50/50 hover:bg-white transition-all duration-300 text-lg placeholder:text-purple-400 placeholder:font-medium"
                        />
                        
                        {/* Enhanced Attach button */}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleAttachClick}
                          disabled={isUploadingImage}
                          className="absolute left-3 top-3 h-12 w-12 rounded-xl text-purple-600 hover:text-purple-700 hover:bg-purple-100 transition-all duration-200"
                          title="Attach image"
                        >
                          <Paperclip className="w-6 h-6" />
                        </Button>
                        
                        {/* Enhanced Send button */}
                        <motion.div
                          className="absolute right-3 top-3"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            onClick={() => sendMessage()}
                            disabled={(!inputValue.trim() && attachedImageUrls.length === 0) || isLoading || isUploadingImage}
                            size="sm"
                            className="h-12 w-12 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 shadow-lg hover:shadow-xl transition-all duration-300"
                          >
                            <Send className="w-6 h-6" />
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                    
                    {attachedImageUrls.length > 0 && (
                      <motion.div 
                        className="mt-4 space-y-2 mx-auto"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {attachedImageUrls.map((url, index) => (
                          <div key={index} className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200/60 text-purple-700 rounded-xl px-4 py-3 w-fit mx-auto shadow-md">
                            <img src={url} alt={`attachment ${index + 1}`} className="w-8 h-8 rounded object-cover" />
                            <span className="text-sm max-w-[200px] truncate font-medium">Image {index + 1} attached</span>
                            <button onClick={() => removeAttachment(index)} className="text-purple-600 hover:text-purple-800 hover:bg-purple-100 rounded-lg p-1" aria-label={`Remove attachment ${index + 1}`}>
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {attachedImageUrls.length > 1 && (
                          <div className="flex justify-center">
                            <button onClick={() => removeAttachment()} className="text-xs text-purple-600 hover:text-purple-800 underline">
                              Remove all images
                            </button>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              </div>
            </div>
          ) : (
            /* Active Chat Layout */
            <>
              {/* Messages Area - Scrollable only here */}
              <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                  <AnimatePresence>
                    {messages.map((message, index) => (
                      <ChatMessage
                        key={message.id}
                        message={message}
                        onSuggestionClick={handleSuggestionClick}
                        isLast={index === messages.length - 1}
                        user={user}
                      />
                    ))}
                  </AnimatePresence>
                  
                  {isLoading && <EnhancedLoadingMessage />}
                  
                  <div ref={messagesEndRef} className="h-4" />
                </div>
              </div>

              {/* Fixed Input Area */}
              <div className="border-t border-purple-200/50 bg-gradient-to-r from-white/90 via-purple-50/80 to-blue-50/80 backdrop-blur-sm p-6 flex-shrink-0 z-30">
                <div className="max-w-4xl mx-auto">
                  <motion.div 
                    className="relative"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <Input
                      ref={inputRef}
                      placeholder="Type your message or attach an image..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      disabled={isLoading}
                      className="pl-14 pr-14 h-14 rounded-2xl border-2 border-purple-200/60 focus:border-purple-400 focus:ring-4 focus:ring-purple-200/50 bg-white/90 shadow-lg text-base transition-all duration-300 hover:shadow-xl"
                    />
                    {/* Attach button */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleAttachClick}
                      disabled={isUploadingImage}
                      className="absolute left-2 top-2 h-10 w-10 rounded-xl text-purple-600 hover:text-purple-700 hover:bg-purple-100 transition-all duration-200"
                      title="Attach image"
                    >
                      <Paperclip className="w-5 h-5" />
                    </Button>
                    <Button
                      onClick={() => sendMessage()}
                      disabled={(!inputValue.trim() && attachedImageUrls.length === 0) || isLoading || isUploadingImage}
                      size="sm"
                      className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      <ArrowUp className="w-5 h-5" />
                    </Button>
                  </motion.div>
                  {attachedImageUrls.length > 0 && (
                    <motion.div 
                      className="mt-3 space-y-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {attachedImageUrls.map((url, index) => (
                        <div key={index} className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200/60 text-purple-700 rounded-xl px-4 py-3 w-fit shadow-md">
                          <img src={url} alt={`attachment ${index + 1}`} className="w-10 h-10 rounded-lg object-cover shadow-sm" />
                          <div className="text-sm max-w-[320px] truncate font-medium">Image {index + 1}</div>
                          <Button variant="ghost" size="sm" onClick={() => removeAttachment(index)} className="h-8 px-2 hover:bg-purple-100 rounded-lg">
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      {attachedImageUrls.length > 1 && (
                        <div className="flex justify-center">
                          <button onClick={() => removeAttachment()} className="text-xs text-purple-600 hover:text-purple-800 underline">
                            Remove all images
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                  <motion.p 
                    className="text-sm text-gray-600 mt-3 text-center font-medium"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    Press Enter to send • Shift+Enter for new line
                  </motion.p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}