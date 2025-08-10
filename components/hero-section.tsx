"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Sparkles, MapPin, Calendar, Plane } from "lucide-react"
import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

const suggestionChips = [
  { icon: <Sparkles className="w-4 h-4" />, text: "Plan a weekend getaway" },
  { icon: <MapPin className="w-4 h-4" />, text: "Inspire me where to go" },
  { icon: <Calendar className="w-4 h-4" />, text: "10-day cultural adventure" },
  { icon: <Plane className="w-4 h-4" />, text: "Budget trip to Europe" },
]

export function HeroSection() {
  const [inputValue, setInputValue] = useState("")
  const router = useRouter()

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
    <div className="relative min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        {/* Main Content */}
        <div className="text-center space-y-8 animate-fade-in">
          {/* Headline */}
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
              Hey, I'm your personal{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-600">
                travel planner
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
              Tell me where you want to go, and I'll handle the rest: flights, hotels, itineraries, activities, in
              seconds.
            </p>
          </div>

          {/* Input Area */}
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="relative">
              <Input
                type="text"
                placeholder="Where would you like to travel?"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full h-14 pl-6 pr-16 text-lg rounded-full border-2 border-gray-200 focus:border-blue-500 focus:ring-0 shadow-lg"
              />
              <Button
                size="icon"
                className="absolute right-2 top-2 w-10 h-10 rounded-full bg-primary hover:bg-primary/90"
                onClick={() => handleSubmit(inputValue)}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            {/* Suggestion Chips */}
            <div className="flex flex-wrap justify-center gap-3">
              {suggestionChips.map((chip, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="rounded-full h-12 px-4 bg-white/80 backdrop-blur-sm border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-all duration-200"
                  onClick={() => handleSubmit(chip.text)}
                >
                  {chip.icon}
                  <span className="ml-2">{chip.text}</span>
                </Button>
              ))}
            </div>

            {/* CTA Link */}
            <div className="pt-4">
              <p className="text-gray-500">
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
