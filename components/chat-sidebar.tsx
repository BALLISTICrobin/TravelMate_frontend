"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Send, Mic, Plus, MapPin } from "lucide-react"
import Image from "next/image"

// Hello

export function ChatSidebar() {
  const [chatInput, setChatInput] = useState("")

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Trip Card */}
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center space-x-2 mb-3">
          <MapPin className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Trip</span>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="relative">
              <Image
                src="/placeholder.svg?height=120&width=280&text=Vietnam+Adventure"
                alt="Trip thumbnail"
                width={280}
                height={120}
                className="w-full h-24 object-cover"
              />
              <div className="absolute top-2 left-2">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-900">1</span>
                </div>
              </div>
              <div className="absolute top-2 right-2">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-900">2</span>
                </div>
              </div>
              <div className="absolute bottom-2 right-2">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-900">3</span>
                </div>
              </div>
            </div>
            <div className="p-3">
              <h3 className="font-semibold text-gray-900 text-sm mb-1">10-Day Vietnamese Cultural Adventure for Two</h3>
              <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white text-sm h-8">
                Open
                <span className="ml-2">→</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chat Messages - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-4">
            Now that we have your trip, how about we modify and reserve it. I can help you tailor your trip, update your
            preferences and add or remove things. Remember, the whole trip will be booked for you hassle free! You don't
            have to do anything.
          </p>
        </div>

        <div className="flex items-start space-x-2">
          <Avatar className="w-6 h-6">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">T</span>
            </div>
          </Avatar>
          <div className="text-xs text-gray-600">
            <p>I'd love to hear your suggestions for improvement. Click to share any feedback.</p>
          </div>
        </div>

        {/* Add more chat messages here for testing scroll */}
        <div className="flex items-start space-x-2">
          <Avatar className="w-6 h-6">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">T</span>
            </div>
          </Avatar>
          <div className="text-xs text-gray-600">
            <p>Would you like me to suggest some alternative accommodations or activities for your Vietnam trip?</p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Avatar className="w-6 h-6">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">T</span>
            </div>
          </Avatar>
          <div className="text-xs text-gray-600">
            <p>I can also help you find the best flight deals and transportation options between cities.</p>
          </div>
        </div>
      </div>

      {/* Chat Input - Fixed at Bottom */}
      <div className="p-4 border-t border-gray-200 flex-shrink-0">
        <div className="flex items-center space-x-2 mb-3">
          <Button variant="ghost" size="sm" className="text-xs text-gray-600 hover:text-blue-600">
            <Plus className="w-3 h-3 mr-1" />
            Modify trip
          </Button>
          <Button variant="ghost" size="sm" className="text-xs text-gray-600 hover:text-blue-600">
            <Plus className="w-3 h-3 mr-1" />
            Make it cheaper
          </Button>
          <Button variant="ghost" size="sm" className="text-xs text-gray-600 hover:text-blue-600">
            <Plus className="w-3 h-3 mr-1" />
            Find me flights
          </Button>
        </div>

        <div className="relative">
          <Input
            type="text"
            placeholder="Ask anything..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="w-full pr-16 h-10 rounded-full border-gray-300 focus:border-blue-500 focus:ring-0 text-sm"
          />
          <div className="absolute right-2 top-1 flex items-center space-x-1">
            <Button size="icon" variant="ghost" className="w-6 h-6">
              <Mic className="w-3 h-3 text-gray-500" />
            </Button>
            <Button size="icon" className="w-6 h-6 bg-blue-500 hover:bg-blue-600 rounded-full">
              <Send className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
