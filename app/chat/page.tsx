"use client"

import type React from "react"
import { useState, useRef, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Loader2, AlertCircle } from "lucide-react"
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
  // ...existing code...
  const searchParams = useSearchParams()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "Hi! I'm your AI travel companion. I can help you plan the perfect trip based on your preferences, budget, and travel style. Where would you like to go?",
      timestamp: new Date(),
      suggestions: initialSuggestions,
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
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
      // Parse the prompt and create request
      const parsedRequest = TripAIService.parsePrompt(messageToSend)
      
      // Ensure required fields are present for the backend
      const finalRequest = {
        prompt: messageToSend,
        destination: parsedRequest.destination || "Japan", // default if not parsed
        durationDays: parsedRequest.durationDays || 7, // default if not parsed
        peopleCount: parsedRequest.peopleCount || 2, // default if not parsed
        ...parsedRequest, // spread parsed values (will override defaults if present)
      }
      
      console.log('Sending request:', finalRequest)
      
      // Add loading message
      const loadingMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: "I'm planning your perfect trip! This might take a moment...",
        timestamp: new Date(),
        isLoading: true,
      }
      setMessages(prev => [...prev, loadingMessage])

      // Call the API
      const itinerary = await TripAIService.createItinerary(finalRequest)

      console.log('Received itinerary:', itinerary)

      // Check if we got a proper itinerary or a guidance message
      if (itinerary.overview && itinerary.days && itinerary.days.length > 0) {
        // Remove loading message and add result
        setMessages(prev => {
          const filtered = prev.filter(msg => !msg.isLoading)
          const responseMessage: ChatMessage = {
            id: (Date.now() + 2).toString(),
            type: "assistant",
            content: "Here's your personalized itinerary! I've included accommodations, activities, restaurants, and travel details.",
            timestamp: new Date(),
            itinerary,
            suggestions: [
              "Modify this itinerary",
              "Add more activities", 
              "Find cheaper options",
              "Plan another trip",
            ],
          }
          return [...filtered, responseMessage]
        })
      } else {
        // Handle guidance or error response
        setMessages(prev => {
          const filtered = prev.filter(msg => !msg.isLoading)
          const errorMessage: ChatMessage = {
            id: (Date.now() + 2).toString(),
            type: "assistant",
            content: itinerary.overview?.summary || "I need more specific information to create your itinerary. Please try a request like 'Plan a 7-day trip to Japan for 2 people starting 2025-08-15'.",
            timestamp: new Date(),
            suggestions: [
              "Plan a 7-day trip to Japan for 2 people",
              "Plan a 5-day trip to Paris for 2 people", 
              "Plan a 10-day trip to Italy for 4 people",
              "Weekend getaway to New York for 2 people",
            ],
          }
          return [...filtered, errorMessage]
        })
      }

    } catch (error) {
      console.error('Error:', error)
      // Remove loading message and add error
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading)
        const errorMessage: ChatMessage = {
          id: (Date.now() + 2).toString(),
          type: "assistant",
          content: "I'm sorry, I encountered an error while planning your trip. Please make sure the backend server is running and try again with a more specific request like 'Plan a 5-day trip to Paris for 2 people'.",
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
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center">
          <Avatar className="w-8 h-8 mr-3">
            <AvatarImage src="/placeholder-logo.svg" alt="AI Assistant" />
            <AvatarFallback>AI</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-lg font-semibold">Trip.AI Assistant</h1>
            <p className="text-sm text-gray-500">Your personal travel planner</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-3xl ${message.type === "user" ? "ml-12" : "mr-12"}`}>
              <div className="flex items-start space-x-3">
                {message.type === "assistant" && (
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src="/placeholder-logo.svg" alt="AI Assistant" />
                    <AvatarFallback>AI</AvatarFallback>
                  </Avatar>
                )}
                
                <div className="flex-1">
                  <Card className={`${
                    message.type === "user" 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-white border-gray-200"
                  }`}>
                    <CardContent className="p-4">
                      {message.isLoading ? (
                        <div className="flex items-center space-x-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{message.content}</span>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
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
                          className="text-sm"
                          onClick={() => handleSendMessage(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                {message.type === "user" && (
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src="/placeholder-user.jpg" alt="User" />
                    <AvatarFallback>U</AvatarFallback>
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
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage src="/placeholder-logo.svg" alt="AI Assistant" />
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <Card className="bg-white border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                      </div>
                      <span className="text-gray-500 text-sm">Planning your trip...</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 px-6 py-4">
        <div className="flex space-x-3">
          <Input
            type="text"
            placeholder="Describe your dream trip..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
            disabled={isTyping}
          />
          <Button 
            onClick={() => handleSendMessage()} 
            disabled={!inputValue.trim() || isTyping}
            className="bg-primary hover:bg-primary/90"
          >
            <Send className="w-4 h-4" />
          </Button>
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
