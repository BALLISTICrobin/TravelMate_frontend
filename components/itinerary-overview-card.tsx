"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CalendarDays, MapPin, Users, Eye } from "lucide-react"
import { ItineraryResponse } from "@/lib/types"

interface ItineraryOverviewCardProps {
  itinerary: ItineraryResponse
  messageId?: string
}

export function ItineraryOverviewCard({ itinerary, messageId }: ItineraryOverviewCardProps) {
  const router = useRouter()

  const handleViewFullItinerary = () => {
    // Store itinerary data in sessionStorage for the detail page
    sessionStorage.setItem('currentItinerary', JSON.stringify(itinerary))
    
    // Navigate to itinerary detail page
    const itineraryId = messageId || Date.now().toString()
    router.push(`/itinerary/${itineraryId}`)
  }

  const { overview } = itinerary

  return (
    <Card className="w-full max-w-md border-l-4 border-l-teal-500">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            {overview.destination}
          </CardTitle>
          <Badge variant="secondary" className="bg-teal-50 text-teal-700">
            {overview.duration_days} days
          </Badge>
        </div>
        <p className="text-sm text-gray-600 line-clamp-2">
          {overview.summary}
        </p>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Trip Info */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              <span>{overview.start_date}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{overview.people_count} people</span>
            </div>
          </div>

          {/* Destinations Preview */}
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <MapPin className="w-4 h-4" />
            <span className="line-clamp-1">
              {itinerary.days
                .slice(0, 3)
                .map(day => (day.title ? day.title.split(' ').pop() : null))
                .filter(Boolean)
                .join(' → ')}
              {itinerary.days.length > 3 && '...'}
            </span>
          </div>

          {/* Photo Preview */}
          {overview.image_urls && overview.image_urls.length > 0 && (
            <div className="flex gap-1 overflow-hidden rounded-md">
              {overview.image_urls.slice(0, 3).map((url, index) => (
                <img
                  key={index}
                  src={url}
                  alt={`${overview.destination} preview`}
                  className="w-16 h-12 object-cover rounded-sm"
                />
              ))}
              {overview.image_urls.length > 3 && (
                <div className="w-16 h-12 bg-gray-100 rounded-sm flex items-center justify-center text-xs text-gray-500">
                  +{overview.image_urls.length - 3}
                </div>
              )}
            </div>
          )}

          {/* View Full Button */}
          <Button 
            onClick={handleViewFullItinerary}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white"
            size="sm"
          >
            <Eye className="w-4 h-4 mr-2" />
            View Full Itinerary & Map
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
