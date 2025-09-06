"use client"

import type React from "react"
import { useState, useRef, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Loader2, Sparkles, Bot, User, Plus } from "lucide-react"
import { ChatMessage } from "@/lib/types"
import { TripAIService } from "@/lib/api"
import { ItineraryOverviewCard } from "@/components/itinerary-overview-card"
import { useGoogleAuth } from "@/hooks/use-google-auth"

const initialSuggestions = [
  "Plan a 7-day trip to Japan for 2 people",
  "Weekend getaway to Paris under budget",
  "Family vacation to Bali for 5 days",
  "Solo backpacking adventure in Thailand",
  "Romantic honeymoon in Santorini",
  "Cultural tour of Rome for 4 days",
  "Business trip to Singapore",
  "Adventure hiking in Nepal",
  "Beach vacation in Maldives",
  "City break in Barcelona",
  "Road trip across Australia",
  "Safari experience in Kenya",
  "Show demo itinerary"
]

// Utility to generate unique IDs
let messageIdCounter = 1
const generateMessageId = () => {
  return `msg-${++messageIdCounter}-${Date.now()}`
}

// Shuffle function for suggestions (client-side only)
const shuffleArray = (array: string[]) => {
  if (typeof window === 'undefined') return array.slice(0, 4) // Return first 4 on server
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function ChatPageInner() {
  const { user } = useGoogleAuth()
  const searchParams = useSearchParams()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "Hello! I'm your AI travel companion. I can help you plan amazing trips, answer travel questions, or just chat about destinations. What can I help you with today?",
      timestamp: new Date("2024-01-01"), // Fixed timestamp for SSR
      suggestions: initialSuggestions.slice(0, 4), // Start with first 4, shuffle on client
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId, setSessionId] = useState("session-1") // Fixed session ID for SSR
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Initialize client-side values after hydration
  useEffect(() => {
    // Generate unique session ID on client side
    setSessionId(`session-${Date.now()}`)
    
    // Shuffle suggestions on client side
    setMessages(prev => 
      prev.map(msg => 
        msg.id === "1" 
          ? { ...msg, suggestions: shuffleArray(initialSuggestions).slice(0, 4) }
          : msg
      )
    )
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Handle initial prompt from URL parameter
  useEffect(() => {
    const prompt = searchParams?.get('prompt')
    if (prompt) {
      handleSendMessage(prompt)
    }
  }, [searchParams])

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || inputValue.trim()
    if (!messageToSend) return

    const userMessage: ChatMessage = {
      id: generateMessageId(),
      type: "user",
      content: messageToSend,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    try {
      // Check for demo command
      if (messageToSend.toLowerCase().includes("demo") || messageToSend.toLowerCase() === "show demo") {
        // Add loading message
        const loadingMessage: ChatMessage = {
          id: generateMessageId(),
          type: "assistant",
          content: "Loading demo itinerary...",
          timestamp: new Date(),
          isLoading: true,
        }
        setMessages(prev => [...prev, loadingMessage])

        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Load demo data from Back_res.txt
        const demoResponse = await fetch('/Back_res.txt?' + Date.now(), {
          cache: 'no-cache',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        }) // Add cache busting
        const demoText = await demoResponse.text()
        const demoData = JSON.parse(demoText)

        // Remove loading message and add demo result
        setMessages(prev => {
          const filtered = prev.filter(msg => !msg.isLoading)
          const responseMessage: ChatMessage = {
            id: generateMessageId(),
            type: "assistant",
            content: "Here's a demo itinerary for Switzerland! This shows how trip planning results will be displayed.",
            timestamp: new Date(),
            itinerary: demoData.itinerary,
            suggestions: [
              "Plan my own trip",
              "Modify this itinerary", 
              "Add more activities",
              "Plan another trip"
            ],
          }
          return [...filtered, responseMessage]
        })
        return
      }

      // Add loading message
      const loadingMessage: ChatMessage = {
        id: generateMessageId(),
        type: "assistant",
        content: "Thinking...",
        timestamp: new Date(),
        isLoading: true,
      }
      setMessages(prev => [...prev, loadingMessage])

      // Call the new chat API
      const response = await TripAIService.chat({ 
        message: messageToSend,
        sessionId: sessionId
      })
      console.log('Received chat response:', response)

      // Remove loading message and add result
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading)
        const responseMessage: ChatMessage = {
          id: generateMessageId(),
          type: "assistant",
          content: response.message || "",
          timestamp: response.timestamp ? new Date(response.timestamp) : new Date(),
          // Only show itinerary if intent is trip_planning and itinerary is present
          itinerary: response.intent === "trip_planning" && response.itinerary ? response.itinerary : undefined,
          suggestions: response.intent === "trip_planning" ? [
            "Modify this itinerary",
            "Add more activities", 
            "Find cheaper options",
            "Plan another trip"
          ] : shuffleArray(initialSuggestions).slice(0, 4),
        }
        return [...filtered, responseMessage]
      })
    } catch (error) {
      console.error("Error sending message:", error)
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading)
        const errorMessage: ChatMessage = {
          id: generateMessageId(),
          type: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date(),
          suggestions: shuffleArray(initialSuggestions).slice(0, 4),
        }
        return [...filtered, errorMessage]
      })
    } finally {
      setIsTyping(false)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
                  <Bot className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
            <div className="text-center space-y-3">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                ✈️ Travel Assistant
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Your intelligent AI companion for planning unforgettable journeys around the world
              </p>
              <div className="flex items-center justify-center space-x-6 pt-4">
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/70 rounded-full shadow-sm border border-gray-200/50">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">AI Online</span>
                </div>
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/70 rounded-full shadow-sm border border-gray-200/50">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700">Instant Responses</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-4 pb-32">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-2xl ${message.type === "user" ? "ml-16" : "mr-16"}`}>
                <div className="flex items-start space-x-3">
                  {message.type === "assistant" && (
                    <Avatar className="w-10 h-10 flex-shrink-0 ring-2 ring-blue-100 shadow-lg">
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white">
                        <Bot className="w-5 h-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className="flex-1">
                    <Card className={`shadow-lg border-0 transition-all duration-300 hover:shadow-xl ${
                      message.type === "user" 
                        ? "bg-gradient-to-r from-blue-500/90 via-indigo-500/90 to-purple-500/90 text-white" 
                        : "bg-gradient-to-br from-emerald-50/80 via-teal-50/60 to-cyan-50/80 border border-gray-100"
                    }`}>
                      <CardContent className="px-3 py-2">
                        {message.isLoading ? (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                            <span className="text-gray-600 font-medium text-sm">{message.content}</span>
                          </div>
                        ) : (
                          <p className={`whitespace-pre-wrap leading-snug text-sm ${
                            message.type === "user" ? "text-white" : "text-gray-800"
                          }`}>
                            {message.content}
                          </p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Display itinerary overview if present */}
                    {message.itinerary && (
                      <div className="mt-3">
                        <ItineraryOverviewCard 
                          itinerary={message.itinerary} 
                          messageId={message.id}
                        />
                      </div>
                    )}

                    {/* Suggestions */}
                    {message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {message.suggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleSendMessage(suggestion)}
                            className="text-xs h-6 px-2.5 hover:bg-blue-50 hover:border-blue-200 transition-colors bg-white/80 border-gray-200 text-gray-700 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>

                  {message.type === "user" && (
                    <Avatar className="w-10 h-10 flex-shrink-0 ring-2 ring-blue-100 shadow-lg">
                      <AvatarImage src={user?.picture || ""} alt={user?.name || "User"} />
                      <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-600 text-white">
                        <User className="w-5 h-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Enhanced Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-white/95 via-white/98 to-white/95 backdrop-blur-lg border-t border-gray-200/50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="relative">
            <Input
              type="text"
              placeholder="Ask me anything about travel..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full h-14 pl-6 pr-16 rounded-2xl border-2 border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 bg-white shadow-lg text-lg placeholder:text-gray-400"
              disabled={isTyping}
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ChatPageInner />
    </Suspense>
  )
}
