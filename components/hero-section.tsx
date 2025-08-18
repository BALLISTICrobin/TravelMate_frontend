"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Sparkles, MapPin, Calendar, Plane } from "lucide-react"
import { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

const suggestionChips = [
  { icon: <Sparkles className="w-4 h-4" />, text: "Plan a weekend getaway" },
  { icon: <MapPin className="w-4 h-4" />, text: "Inspire me where to go" },
  { icon: <Calendar className="w-4 h-4" />, text: "10-day cultural adventure" },
  { icon: <Plane className="w-4 h-4" />, text: "Budget trip to Europe" },
]

const exampleTexts = [
  "Plan a romantic 5-day trip to Rome for couples...",
  "Find the best beaches in Bali for my honeymoon...",
  "Create a budget-friendly European adventure...",
  "Suggest family activities in Tokyo for 4 days...",
  "Plan a solo backpacking trip through Thailand...",
  "Find luxury resorts in Maldives for vacation...",
  "Design a cultural tour of Egypt and pyramids..."
]

export function HeroSection() {
  const [inputValue, setInputValue] = useState("")
  const [animatedText, setAnimatedText] = useState("")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const router = useRouter()

  // Animated typing effect
  useEffect(() => {
    const startTyping = () => {
      setIsTyping(true)
      const currentText = exampleTexts[currentIndex]
      let charIndex = 0
      setAnimatedText("")
      
      const typeInterval = setInterval(() => {
        if (charIndex < currentText.length) {
          setAnimatedText(currentText.slice(0, charIndex + 1))
          charIndex++
        } else {
          clearInterval(typeInterval)
          setTimeout(() => {
            setIsTyping(false)
            const eraseInterval = setInterval(() => {
              setAnimatedText(prev => {
                if (prev.length > 0) {
                  return prev.slice(0, -1)
                } else {
                  clearInterval(eraseInterval)
                  setCurrentIndex((prevIndex) => (prevIndex + 1) % exampleTexts.length)
                  return ""
                }
              })
            }, 30)
          }, 2000)
        }
      }, 80)
    }

    const timer = setTimeout(startTyping, 500)
    return () => clearTimeout(timer)
  }, [currentIndex])

  const handleSubmit = (prompt: string) => {
    if (prompt.trim()) {
      // Navigate to chat page with the prompt as a URL parameter
      const encodedPrompt = encodeURIComponent(prompt.trim())
      router.push(`/chat?prompt=${encodedPrompt}`)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(inputValue)
    }
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-32">
        {/* Main Content */}
        <div className="text-center space-y-8 animate-fade-in">
          {/* Headline */}
          <div className="space-y-6">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Travel Planning
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight">
              Hey, I'm your personal{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600">
                travel planner
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Tell me where you want to go, and I'll handle the rest: flights, hotels, itineraries, activities, in
              seconds.
            </p>
          </div>

          {/* Enhanced Input Area */}
          <div className="max-w-2xl mx-auto space-y-6" data-hero-section>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <div className="relative bg-white rounded-full p-2 shadow-2xl border border-gray-100">
                <Input
                  type="text"
                  placeholder={inputValue ? "" : animatedText + (isTyping ? "|" : "")}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full h-14 pl-6 pr-16 text-lg border-0 focus:ring-0 rounded-full bg-transparent placeholder:text-gray-400"
                />
                <Button
                  size="icon"
                  className="absolute right-2 top-2 w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg transition-all duration-200 hover:scale-105"
                  onClick={() => handleSubmit(inputValue)}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Enhanced Suggestion Chips */}
            <div className="flex flex-wrap justify-center gap-3">
              {suggestionChips.map((chip, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="rounded-full h-12 px-6 bg-white/80 backdrop-blur-sm border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 hover:scale-105 hover:shadow-lg"
                  onClick={() => handleSubmit(chip.text)}
                >
                  {chip.icon}
                  <span className="ml-2 font-medium">{chip.text}</span>
                </Button>
              ))}
            </div>

            {/* Enhanced CTA */}
            <div className="pt-6">
              <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>AI Assistant Online</span>
                </div>
                <span>•</span>
                <span>Instant responses</span>
                <span>•</span>
                <span>24/7 available</span>
              </div>
              <p className="text-gray-500 mt-2">
                Not sure where to start?{" "}
                <button className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2 transition-colors">
                  See how it works ↓
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative h-96 md:h-[500px] rounded-2xl overflow-hidden shadow-2xl animate-float">
          <Image
            src="https://sjc.microlink.io/bOPaZzbwrtEAKQjE-b1OwOYnUo8WPPiNmRV61XY9zGj840wkNwNlgCbO4gmIjN_APBWC6b03SHxgWaptupTfTw.jpeg"
            alt="Aerial view of tropical coastline with turquoise waters"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          {/* Floating Info Card */}
          <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">L</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">How I Plan Your Experience</p>
                <div className="flex items-center space-x-4 text-xs text-gray-600 mt-1">
                  <button className="hover:text-blue-600 transition-colors">Copy link</button>
                  <span>•</span>
                  <span>1/1</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
