"use client"

import React, { Suspense } from "react"
import { ModernChatInterface } from "@/components/modern-chat-interface"

function ChatPageInner() {
  return <ModernChatInterface />
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-8 h-8 bg-white rounded-full"></div>
          </div>
          <p className="text-gray-600">Loading chat interface...</p>
        </div>
      </div>
    }>
      <ChatPageInner />
    </Suspense>
  )
}
