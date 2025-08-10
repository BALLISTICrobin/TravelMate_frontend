"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Navigation, Maximize2, Minimize2 } from "lucide-react"

interface Destination {
  id: number
  name: string
  days: string
  coordinates: [number, number]
}

interface TravelMapProps {
  destinations: Destination[]
}

export function TravelMap({ destinations }: TravelMapProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  return (
    <div className={`bg-white ${isFullscreen ? "fixed inset-0 z-50" : "h-full flex flex-col"}`}>
      {/* Map Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
        <h3 className="font-semibold text-gray-900">Route Map</h3>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="text-gray-600">
            <Navigation className="w-4 h-4 mr-2" />
            Modify Route
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)} className="w-8 h-8">
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Map Container - Fixed height, internal scrolling */}
      <div className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-200 overflow-auto">
          {/* Map content */}
          <div className="min-h-full h-full">
            <div className="absolute top-4 left-4 z-10">
              <div className="bg-white/90 backdrop-blur-sm rounded-lg p-2 text-xs">
                <div className="font-semibold text-gray-900">Vietnam</div>
                <div className="text-gray-600">Cultural Route</div>
              </div>
            </div>

            {/* Vietnam map with route */}
            <svg viewBox="0 0 400 600" className="w-full h-full min-h-[600px]">
              {/* Vietnam country outline (simplified) */}
              <path
                d="M200 50 L220 80 L240 120 L250 160 L245 200 L240 240 L235 280 L230 320 L225 360 L220 400 L215 440 L210 480 L205 520 L200 550 L180 540 L160 530 L140 520 L130 480 L135 440 L140 400 L145 360 L150 320 L155 280 L160 240 L165 200 L170 160 L175 120 L180 80 L200 50"
                fill="rgba(34, 197, 94, 0.3)"
                stroke="rgba(34, 197, 94, 0.5)"
                strokeWidth="2"
              />

              {/* Travel route line */}
              <path
                d="M200 120 L210 200 L205 280 L200 360 L195 440"
                stroke="#ef4444"
                strokeWidth="3"
                fill="none"
                strokeDasharray="5,5"
              />

              {/* Destination markers */}
              {destinations.map((dest, index) => {
                const y = 120 + index * 110
                return (
                  <g key={dest.id}>
                    {/* Marker circle */}
                    <circle cx="200" cy={y} r="12" fill="white" stroke="#ef4444" strokeWidth="2" />
                    <circle cx="200" cy={y} r="6" fill="#ef4444" />
                    <text x="200" y={y + 2} textAnchor="middle" className="text-xs font-bold fill-white">
                      {dest.id}
                    </text>

                    {/* Location label */}
                    <rect
                      x={index % 2 === 0 ? "220" : "120"}
                      y={y - 10}
                      width="60"
                      height="20"
                      rx="10"
                      fill="white"
                      stroke="#e5e7eb"
                    />
                    <text
                      x={index % 2 === 0 ? "250" : "150"}
                      y={y + 2}
                      textAnchor="middle"
                      className="text-xs font-medium fill-gray-900"
                    >
                      {dest.name}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* Destination List - Fixed at bottom */}
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-white/95 backdrop-blur-sm rounded-lg p-3 space-y-2">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Destinations</h4>
            {destinations.map((dest) => (
              <div key={dest.id} className="flex items-center space-x-3 text-xs">
                <div className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center font-bold">
                  {dest.id}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{dest.name}</div>
                  <div className="text-gray-500">Days {dest.days}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
