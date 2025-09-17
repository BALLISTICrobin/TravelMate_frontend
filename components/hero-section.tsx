"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Sparkles, MapPin, Calendar, Plane } from "lucide-react"
import { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

const suggestionChips = [
  { icon: <Sparkles className="w-4 h-4" />, text: "Create AI photobooks" },
  { icon: <MapPin className="w-4 h-4" />, text: "Check safety zones" },
  { icon: <Calendar className="w-4 h-4" />, text: "Plan smart itineraries" },
  { icon: <Plane className="w-4 h-4" />, text: "Generate travel vlogs" },
]

const exampleTexts = [
  "Plan a 7-day adventure trip to Japan with safety analysis...",
  "Create a photobook from my European vacation photos...",
  "Generate a travel vlog from my beach holiday memories...",
  "Check crime safety for my upcoming business trip to NYC...",
  "Plan a budget-friendly family trip with disaster risk assessment...",
  "Find the best photo spots in Paris for my photography tour...",
  "Create an AI-powered blog about my recent mountain expedition..."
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
              Your AI-powered{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600">
                travel companion
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Plan trips with AI, create stunning photobooks, generate travel vlogs, and explore destinations safely with real-time risk analysis.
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
            </div>
          </div>
        </div>
      </div>

      {/* Hero Image */}
      {/* <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative h-96 md:h-[500px] rounded-2xl overflow-hidden shadow-2xl animate-float">
          <Image
            src="https://sjc.microlink.io/bOPaZzbwrtEAKQjE-b1OwOYnUo8WPPiNmRV61XY9zGj840wkNwNlgCbO4gmIjN_APBWC6b03SHxgWaptupTfTw.jpeg"
            alt="Aerial view of tropical coastline with turquoise waters"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      </div> */}
    </div>
  )
}
