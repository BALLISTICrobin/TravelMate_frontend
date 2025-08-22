"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Mic } from "lucide-react"

export function StickyChat() {
  const [isVisible, setIsVisible] = useState(false)
  const [animatedText, setAnimatedText] = useState("")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const heroSectionRef = useRef<HTMLElement | null>(null)
  
  const exampleTexts = [
    "Plan a romantic 5-day trip to Rome for couples...",
    "Find the best beaches in Bali for my honeymoon...",
    "Create a budget-friendly European adventure...",
    "Suggest family activities in Tokyo for 4 days...",
    "Plan a solo backpacking trip through Thailand...",
    "Find luxury resorts in Maldives for vacation...",
    "Design a cultural tour of Egypt and pyramids..."
  ]

  // Handle scroll visibility - show only after original hero chat crosses top
  useEffect(() => {
    const handleScroll = () => {
      const heroSection = document.querySelector('[data-hero-section]')
      if (heroSection) {
        const rect = heroSection.getBoundingClientRect()
        // Show sticky chat only when original hero section crosses the top
        setIsVisible(rect.bottom < 100)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Animated typing effect with continuous loop
  useEffect(() => {
    if (!isVisible) return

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
          // Wait, then clear and move to next
          setTimeout(() => {
            setIsTyping(false)
            // Erase text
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
  }, [isVisible, currentIndex])

  const handleSubmit = () => {
    const prompt = inputValue.trim() || animatedText
    if (prompt) {
      const encodedPrompt = encodeURIComponent(prompt)
      router.push(`/chat?prompt=${encodedPrompt}`)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }

  if (!isVisible) return null

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-2xl px-4 animate-fade-in">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200/50 p-4 animate-slide-down">
        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={inputValue ? "" : animatedText + (isTyping ? "|" : "")}
              className="w-full h-12 pl-4 pr-20 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 bg-gray-50/50 placeholder:text-blue-400"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex space-x-2">
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Mic className="h-4 w-4 text-gray-500" />
              </Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                className="h-8 w-8 p-0 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-lg transition-all hover:scale-105"
              >
                <Send className="h-4 w-4 text-white" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
