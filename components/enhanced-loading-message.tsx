"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bot, MapPin, Plane, Clock } from "lucide-react"

const loadingMessages = [
  { text: "Thinking...", duration: 3000 },
  { text: "Searching for the best destinations...", duration: 5000 },
  { text: "Analyzing travel options...", duration: 5000 },
  { text: "Finding great accommodations...", duration: 5000 },
  { text: "Planning your perfect itinerary...", duration: 5000 },
  { text: "Checking for the best deals...", duration: 5000 },
  { text: "Almost ready with your travel plan...", duration: 10000 },
  { text: "Finalizing your amazing trip...", duration: 15000 },
  { text: "Still working on it, creating something special...", duration: 30000 },
  { text: "Your travel plan is taking shape beautifully...", duration: 60000 },
  { text: "Almost there! Putting the finishing touches...", duration: 120000 },
  { text: "Thanks for your patience, creating an amazing experience...", duration: 300000 }
]

interface EnhancedLoadingMessageProps {
  className?: string
}

export function EnhancedLoadingMessage({ className }: EnhancedLoadingMessageProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0)
  const [startTime] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      
      // Find the appropriate message based on elapsed time
      let accumulatedTime = 0
      for (let i = 0; i < loadingMessages.length; i++) {
        accumulatedTime += loadingMessages[i].duration
        if (elapsed < accumulatedTime && i !== currentMessageIndex) {
          setCurrentMessageIndex(i)
          break
        }
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [startTime, currentMessageIndex])

  const dotVariants = {
    initial: { y: 0 },
    animate: { y: -5 }
  }

  const dotTransition = {
    duration: 0.5,
    repeat: Infinity,
    repeatType: "reverse" as const,
    ease: "easeInOut" as const
  }

  const currentMessage = loadingMessages[currentMessageIndex]
  const elapsed = Math.floor((Date.now() - startTime) / 1000)
  const minutes = Math.floor(elapsed / 60)
  const seconds = elapsed % 60

  const getIcon = () => {
    if (currentMessageIndex <= 1) return <Bot className="w-4 h-4" />
    if (currentMessageIndex <= 3) return <MapPin className="w-4 h-4" />
    if (currentMessageIndex <= 5) return <Plane className="w-4 h-4" />
    return <Clock className="w-4 h-4" />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 p-6 bg-white/50 ${className}`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        <Avatar className="w-8 h-8 ring-2 ring-blue-200 bg-gradient-to-br from-blue-500 to-indigo-500">
          <AvatarFallback className="text-white text-sm font-medium">
            {getIcon()}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Loading Content */}
      <div className="flex-1 max-w-3xl">
        <div className="p-4 rounded-2xl bg-white border border-gray-200 mr-8 max-w-md">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <motion.span 
                key={currentMessageIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-gray-700 text-sm"
              >
                {currentMessage.text}
              </motion.span>
              <div className="flex gap-1">
                {[0, 1, 2].map((index) => (
                  <motion.div
                    key={index}
                    variants={dotVariants}
                    initial="initial"
                    animate="animate"
                    transition={{
                      ...dotTransition,
                      delay: index * 0.1
                    }}
                    className="w-2 h-2 bg-blue-500 rounded-full"
                  />
                ))}
              </div>
            </div>
            {elapsed > 30 && (
              <div className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Processing for {minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`}
              </div>
            )}
            {elapsed > 120 && (
              <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded-lg border border-blue-200">
                ✨ Your request is complex and we're crafting something amazing! 
                The backend is still working on your detailed travel plan.
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
