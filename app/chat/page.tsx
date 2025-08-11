"use client"

import type React from "react"
import { useState, useRef, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Loader2, Sparkles } from "lucide-react"
import { ChatMessage } from "@/lib/types"
import { TripAIService } from "@/lib/api"
import { ItineraryOverviewCard } from "@/components/itinerary-overview-card"

const initialSuggestions = [
  "Plan a 7-day trip to Japan for 2 people",
  "Weekend getaway to Paris under budget",
  "Family vacation to Bali for 5 days",
  "Solo backpacking adventure in Thailand",
  "Romantic honeymoon in Santorini",
  "Cultural tour of Rome for 4 days",
]

function ChatPageInner() {
  const searchParams = useSearchParams()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "Hello! I'm your AI travel companion. I can help you plan amazing trips, answer travel questions, or just chat about destinations. What can I help you with today?",
      timestamp: new Date(),
      suggestions: initialSuggestions,
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId] = useState(() => Date.now().toString())
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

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
      id: Date.now().toString(),
      type: "user",
      content: messageToSend,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    try {
      // Add loading message
      const loadingMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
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
          id: (Date.now() + 2).toString(),
          type: "assistant",
          content: response.message || "",
          timestamp: response.timestamp ? new Date(response.timestamp) : new Date(),
          // Only show itinerary if intent is TRAVEL_PLANNING and itinerary is present
          itinerary: response.intent === "TRAVEL_PLANNING" && response.itinerary ? response.itinerary : undefined,
          suggestions: response.intent === "TRAVEL_PLANNING" ? [
            "Modify this itinerary",
            "Add more activities", 
            "Find cheaper options",
            "Plan another trip",
          ] : [
            "Plan a trip for me",
            "Tell me about destinations",
            "Travel tips",
            "What's popular now?"
          ],
        }
        return [...filtered, responseMessage]
      })

    } catch (error) {
      console.error('Error:', error)
      // Remove loading message and add error
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading)
        const errorMessage: ChatMessage = {
          id: (Date.now() + 2).toString(),
          type: "assistant",
          content: "I'm sorry, I encountered an error. Please try again.",
          timestamp: new Date(),
          suggestions: initialSuggestions,
        }
        return [...filtered, errorMessage]
      })
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-200/50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Avatar className="w-10 h-10 ring-2 ring-blue-100">
                  <AvatarImage src="/placeholder-logo.svg" alt="AI Assistant" />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                    <Sparkles className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <div className="text-center">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Travel Assistant
                </h1>
                <p className="text-sm text-gray-500">Your AI travel companion</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-6 pb-32">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-3xl ${message.type === "user" ? "ml-12" : "mr-12"}`}>
                <div className="flex items-start space-x-3">
                  {message.type === "assistant" && (
                    <Avatar className="w-8 h-8 flex-shrink-0 ring-2 ring-blue-100">
                      <AvatarImage src="/placeholder-logo.svg" alt="AI Assistant" />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs">
                        AI
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className="flex-1">
                    <Card className={`shadow-lg border-0 ${
                      message.type === "user" 
                        ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white" 
                        : "bg-white border border-gray-100"
                    }`}>
                      <CardContent className="p-4">
                        {message.isLoading ? (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-gray-600">{message.content}</span>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Display itinerary overview if present */}
                    {message.itinerary && (
                      <div className="mt-4">
                        <ItineraryOverviewCard 
                          itinerary={message.itinerary} 
                          messageId={message.id}
                        />
                      </div>
                    )}

                    {/* Suggestions */}
                    {message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {message.suggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            className="text-xs bg-white/50 hover:bg-white/80 border-gray-200 hover:border-blue-300 transition-all duration-200"
                            onClick={() => handleSendMessage(suggestion)}
                          >
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>

                  {message.type === "user" && (
                    <Avatar className="w-8 h-8 flex-shrink-0 ring-2 ring-blue-100">
                      <AvatarImage src="/placeholder-user.jpg" alt="User" />
                      <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-600 text-white text-xs">
                        You
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="max-w-3xl mr-12">
                <div className="flex items-start space-x-3">
                  <Avatar className="w-8 h-8 flex-shrink-0 ring-2 ring-blue-100">
                    <AvatarImage src="/placeholder-logo.svg" alt="AI Assistant" />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs">
                      AI
                    </AvatarFallback>
                  </Avatar>
                  <Card className="bg-white border border-gray-100 shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Fixed Input at Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200/50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="relative">
            <div className="flex items-center space-x-3 bg-white rounded-2xl shadow-xl border border-gray-200/50 p-2">
              <div className="flex-1 relative">
                <Input
                  type="text"
                  placeholder="Ask me anything about travel..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="border-0 focus:ring-0 text-base placeholder:text-gray-400 bg-transparent"
                  disabled={isTyping}
                />
              </div>
              <Button 
                onClick={() => handleSendMessage()} 
                disabled={!inputValue.trim() || isTyping}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl px-6 py-2 transition-all duration-200 shadow-lg disabled:opacity-50"
              >
                {isTyping ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div>Loading chat...</div>}>
      <ChatPageInner />
    </Suspense>
  )
}
