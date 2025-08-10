"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Loader2, AlertCircle } from "lucide-react"
import { ChatMessage } from "@/lib/types"
import { TripAIService } from "@/lib/api"
import { ItineraryDisplay } from "@/components/itinerary-display"

const initialSuggestions = [
  "Plan a 7-day trip to Japan for 2 people",
  "Weekend getaway to Paris under budget",
  "Family vacation to Bali for 5 days",
  "Solo backpacking adventure in Thailand",
  "Romantic honeymoon in Santorini",
  "Cultural tour of Rome for 4 days",
]

export default function ChatPage() {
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
      const itinerary = await TripAIService.createItinerary({
        ...parsedRequest,
        prompt: messageToSend,
      })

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
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: message,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(message)
      setMessages((prev) => [...prev, aiResponse])
      setIsTyping(false)
    }, 1500)
  }

  const generateAIResponse = (userMessage: string): Message => {
    const lowerMessage = userMessage.toLowerCase()

    if (lowerMessage.includes("japan") || lowerMessage.includes("tokyo")) {
      return {
        id: Date.now().toString(),
        type: "assistant",
        content:
          "Great choice! Japan offers an incredible mix of traditional culture and modern innovation. I can create a detailed itinerary covering Tokyo, Kyoto, and Osaka. Would you like me to focus on cultural experiences, food tours, or a mix of everything?",
        timestamp: new Date(),
        suggestions: [
          "Cultural temples and gardens",
          "Food and street markets",
          "Modern Tokyo attractions",
          "Traditional ryokan stays",
        ],
        tripData: {
          title: "10-Day Japanese Cultural Adventure",
          duration: "10 days",
          travelers: 2,
          budget: "$3,500 - $4,500",
          destinations: ["Tokyo", "Kyoto", "Osaka", "Mount Fuji"],
          image: "/placeholder.svg?height=200&width=300&text=Japan+Trip",
        },
      }
    }

    if (lowerMessage.includes("europe") || lowerMessage.includes("european")) {
      return {
        id: Date.now().toString(),
        type: "assistant",
        content:
          "Europe is perfect for diverse experiences! I can plan a multi-city adventure covering historic capitals, scenic countryside, and vibrant cultures. What's your preferred travel style - fast-paced city hopping or slower, immersive exploration?",
        timestamp: new Date(),
        suggestions: [
          "Classic Western Europe tour",
          "Eastern European gems",
          "Mediterranean coastal route",
          "Nordic adventure",
        ],
      }
    }

    if (lowerMessage.includes("budget") || lowerMessage.includes("cheap") || lowerMessage.includes("affordable")) {
      return {
        id: Date.now().toString(),
        type: "assistant",
        content:
          "I love helping travelers maximize their experiences on any budget! Let me know your budget range and preferred destinations, and I'll create an amazing itinerary with budget-friendly accommodations, local transportation, and free activities.",
        timestamp: new Date(),
        suggestions: ["Under $1000 total", "$1000 - $2500", "$2500 - $5000", "Flexible budget"],
      }
    }

    // Default response
    return {
      id: Date.now().toString(),
      type: "assistant",
      content:
        "That sounds like an exciting trip! To create the perfect itinerary for you, I'd love to know more details. What's your budget range, how many travelers, and what type of experiences are you most interested in?",
      timestamp: new Date(),
      suggestions: [
        "Tell me about budget",
        "Adventure activities",
        "Cultural experiences",
        "Relaxation and beaches",
        "Food and nightlife",
      ],
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(inputValue)
    }
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">T</span>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Trip.AI Assistant</h1>
            <p className="text-sm text-gray-500">Your personal travel planning companion</p>
          </div>
        </div>
      </div>

      {/* Messages Container - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`flex space-x-3 max-w-3xl ${message.type === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
            >
              <Avatar className="w-8 h-8 flex-shrink-0">
                {message.type === "assistant" ? (
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs">T</span>
                  </div>
                ) : (
                  <>
                    <AvatarImage src="/placeholder.svg?height=32&width=32" />
                    <AvatarFallback>U</AvatarFallback>
                  </>
                )}
              </Avatar>

              <div className="flex-1">
                <div
                  className={`rounded-2xl p-4 ${
                    message.type === "user"
                      ? "bg-blue-500 text-white ml-12"
                      : "bg-white border border-gray-200 shadow-sm"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                </div>

                {/* Trip Data Card */}
                {message.tripData && (
                  <Card className="mt-4 overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex">
                        <div className="flex-1 p-6">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">{message.tripData.title}</h3>
                          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>{message.tripData.duration}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Users className="w-4 h-4" />
                              <span>{message.tripData.travelers} travelers</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <DollarSign className="w-4 h-4" />
                              <span>{message.tripData.budget}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="w-4 h-4" />
                              <span>{message.tripData.destinations.join(", ")}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2 mt-4">
                            <Button
                              size="sm"
                              className="bg-blue-500 hover:bg-blue-600"
                              onClick={() => (window.location.href = "/itinerary/vietnam-adventure")}
                            >
                              <Map className="w-4 h-4 mr-2" />
                              View Itinerary
                            </Button>
                            <Button size="sm" variant="outline">
                              <Hotel className="w-4 h-4 mr-2" />
                              Book Hotels
                            </Button>
                          </div>
                        </div>
                        <div className="w-48 relative">
                          <Image
                            src={message.tripData.image || "/placeholder.svg"}
                            alt={message.tripData.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Suggestions */}
                {message.suggestions && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {message.suggestions.map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="rounded-full text-xs bg-white hover:bg-blue-50 hover:border-blue-300"
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                )}

                <p className="text-xs text-gray-400 mt-2">
                  {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex space-x-3 max-w-3xl">
              <Avatar className="w-8 h-8 flex-shrink-0">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xs">T</span>
                </div>
              </Avatar>
              <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-4">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Fixed at Bottom */}
      <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Ask me anything about your trip..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full pr-12 h-12 rounded-full border-2 border-gray-200 focus:border-blue-500 focus:ring-0"
              disabled={isTyping}
            />
            <Button
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim() || isTyping}
              size="icon"
              className="absolute right-2 top-2 w-8 h-8 rounded-full bg-blue-500 hover:bg-blue-600"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 mt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSendMessage("Plan a weekend trip")}
            className="text-xs text-gray-600 hover:text-blue-600 hover:bg-blue-50"
          >
            <Calendar className="w-3 h-3 mr-1" />
            Weekend Trip
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSendMessage("Budget travel options")}
            className="text-xs text-gray-600 hover:text-blue-600 hover:bg-blue-50"
          >
            <DollarSign className="w-3 h-3 mr-1" />
            Budget Travel
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSendMessage("Family vacation ideas")}
            className="text-xs text-gray-600 hover:text-blue-600 hover:bg-blue-50"
          >
            <Users className="w-3 h-3 mr-1" />
            Family Trip
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSendMessage("Adventure travel")}
            className="text-xs text-gray-600 hover:text-blue-600 hover:bg-blue-50"
          >
            <Camera className="w-3 h-3 mr-1" />
            Adventure
          </Button>
        </div>
      </div>
    </div>
  )
}
