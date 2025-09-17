"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Bot, User, Copy, ThumbsUp, ThumbsDown, Bot as BotIcon, Cpu } from "lucide-react"
import { ItineraryOverviewCard } from "@/components/itinerary-overview-card"
import { ChatAPIService, type ParsedMessage } from '@/lib/chat-api'
import { cn } from '@/lib/utils'

interface ChatMessageProps {
  message: ParsedMessage
  onSuggestionClick?: (suggestion: string) => void
  isLast?: boolean
  user?: {
    id: string
    email: string
    name: string
    picture: string
    given_name?: string
    family_name?: string
    token?: string
    userId?: number
    first_name?: string
    last_name?: string
    profile_picture?: string
    created_at?: string
    updated_at?: string
    google_id?: string
  } | null
}

export function ChatMessage({ message, onSuggestionClick, isLast, user }: ChatMessageProps) {
  const isUser = message.type === 'user'
  const timestamp = ChatAPIService.formatTimestamp(message.timestamp)

  const messageVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30
      }
    }
  }

  const suggestionVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 25
      }
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy text:', error)
    }
  }

  return (
    <motion.div
      variants={messageVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        "flex gap-4 p-6",
        isUser ? "flex-row-reverse bg-transparent" : "bg-white/50"
      )}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        <Avatar className={cn(
          "w-8 h-8 ring-2",
          isUser 
            ? "ring-purple-200 bg-gradient-to-br from-purple-500 to-blue-500" 
            : "ring-blue-200 bg-gradient-to-br from-blue-500 to-indigo-500"
        )}>
          {isUser && user ? (
            <AvatarImage src={user.picture || user.profile_picture} alt={user.name} />
          ) : null}
          <AvatarFallback className="text-white text-sm font-medium">
            {isUser ? <User className="w-4 h-4" /> : <Cpu className="w-4 h-4" />}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex-1 max-w-3xl",
        isUser ? "flex flex-col items-end" : "flex flex-col items-start"
      )}>
        {/* Attached Images - Show above user message */}
        {isUser && message.attachedImages && message.attachedImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-3 ml-8 w-full flex flex-wrap gap-2 justify-end"
          >
            {message.attachedImages.map((imageUrl, index) => (
              <div
                key={index}
                className="bg-white border border-purple-200 rounded-lg p-2 shadow-sm"
              >
                <img
                  src={imageUrl}
                  alt={`Attached image ${index + 1}`}
                  className="w-16 h-16 object-cover rounded"
                />
              </div>
            ))}
          </motion.div>
        )}

        {/* Message Bubble */}
        <div className={cn(
          "p-4 rounded-2xl shadow-sm max-w-full",
          isUser 
            ? "bg-gradient-to-br from-purple-500 to-blue-500 text-white ml-8"
            : "bg-white border border-gray-200 mr-8"
        )}>
          {/* Message Text */}
          <div className={cn(
            "prose prose-sm max-w-none",
            isUser ? "text-white prose-headings:text-white prose-p:text-white prose-strong:text-white" : ""
          )}>
            {message.content}
          </div>

          {/* Action Buttons for Assistant Messages */}
          {!isUser && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(message.content)}
                className="h-7 px-2 text-gray-500 hover:text-gray-700"
              >
                <Copy className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-gray-500 hover:text-green-600"
              >
                <ThumbsUp className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-gray-500 hover:text-red-600"
              >
                <ThumbsDown className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <p className={cn(
          "text-xs text-gray-400 mt-2 px-1",
          isUser ? "text-right" : "text-left"
        )}>
          {timestamp}
        </p>

        {/* Itinerary Card for Trip Planning */}
        {!isUser && message.intent === 'trip_planning' && message.itinerary && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-4 w-full mr-8"
          >
            <ItineraryOverviewCard 
              itinerary={message.itinerary}
            />
          </motion.div>
        )}

        {/* Suggestions - Only for welcome message */}
        {!isUser && message.suggestions && message.suggestions.length > 0 && 
         message.id === 0 && ( // Only show for the welcome message
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 space-y-2 w-full mr-8"
          >
            <p className="text-sm text-gray-500 mb-3">Suggestions:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.suggestions.map((suggestion, index) => (
                <motion.div
                  key={suggestion}
                  variants={suggestionVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ delay: 0.6 + index * 0.1 }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSuggestionClick?.(suggestion)}
                    className="w-full text-left justify-start h-auto p-3 text-sm hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 hover:border-purple-200 transition-all duration-300"
                  >
                    {suggestion}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
