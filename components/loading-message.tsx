"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bot } from "lucide-react"

export function LoadingMessage() {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-4 p-6 bg-white/50"
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        <Avatar className="w-8 h-8 ring-2 ring-blue-200 bg-gradient-to-br from-blue-500 to-indigo-500">
          <AvatarFallback className="text-white text-sm font-medium">
            <Bot className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Loading Content */}
      <div className="flex-1 max-w-3xl">
        <div className="p-4 rounded-2xl bg-white border border-gray-200 mr-8 max-w-xs">
          <div className="flex items-center gap-1">
            <span className="text-gray-500 text-sm mr-2">Thinking</span>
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
        </div>
      </div>
    </motion.div>
  )
}
