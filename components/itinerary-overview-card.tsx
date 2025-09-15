"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CalendarDays, MapPin, Users, Eye, Save, Check } from "lucide-react"
import { ItineraryResponse, NewTravelItinerary } from "@/lib/types"
import { TripAIService } from "@/lib/api"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { toast } from "@/hooks/use-toast"

interface ItineraryOverviewCardProps {
  itinerary: ItineraryResponse | NewTravelItinerary
  messageId?: string
}

export function ItineraryOverviewCard({ itinerary, messageId }: ItineraryOverviewCardProps) {
  const router = useRouter()
  const { user } = useGoogleAuth()
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const handleViewFullItinerary = () => {
    // Store itinerary data in sessionStorage for the detail page
    sessionStorage.setItem('currentItinerary', JSON.stringify(itinerary))
    
    // Store current session ID so we can return to it
    const currentSessionId = sessionStorage.getItem('activeSessionId')
    if (currentSessionId) {
      sessionStorage.setItem('returnToSessionId', currentSessionId)
    }
    
    // Navigate to itinerary detail page
    const itineraryId = messageId || Date.now().toString()
    router.push(`/itinerary/${itineraryId}`)
  }

  const handleSaveItinerary = async () => {
    if (!user || !user.id) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to save your itinerary.",
        variant: "destructive"
      })
      return
    }

    setIsSaving(true)
    try {
      const activeSessionId = typeof window !== 'undefined' ? sessionStorage.getItem('activeSessionId') || undefined : undefined
      // If messageId was provided by the chat message, pass it through so backend stores it in metadata
      await TripAIService.saveItinerary(itinerary, user.id, {
        messageId: messageId,
        sessionId: activeSessionId,
        // Use the on-card summary if available to keep overviewMessage consistent
        message: (() => {
          const it: any = itinerary as any
          const ov = it?.overview || {}
          const destination = ov.destination_location || ov.destination
          const days = ov.duration_days || (Array.isArray((it as any)?.days) ? (it as any).days.length : undefined)
          const start = ov.start_date
          const end = ov.end_date
          if (destination && days && start) {
            const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '')
            const startFmt = fmt(start)
            const endFmt = fmt(end)
            const datePart = startFmt && endFmt ? (startFmt === endFmt ? `The trip starts and ends on ${startFmt}.` : `The trip runs from ${startFmt} to ${endFmt}.`) : ''
            return `Okay, I have created a ${days}-day trip to ${destination} for you. ${datePart}`.trim()
          }
          return undefined
        })()
      })
      setIsSaved(true)
      toast({
        title: "Itinerary Saved",
        description: "Your itinerary has been saved successfully!",
        variant: "default"
      })
    } catch (error) {
      console.error('Error saving itinerary:', error)
      toast({
        title: "Save Failed",
        description: "Failed to save itinerary. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle both old and new itinerary formats
  const isNewFormat = 'Cities' in itinerary
  
  let overview: any
  let destinations: string
  
  if (isNewFormat) {
    const newItinerary = itinerary as NewTravelItinerary
    overview = newItinerary.overview
    // Get destinations from Cities
    destinations = newItinerary.Cities
      .slice(0, 3)
      .map(city => city.travel.to)
      .filter(Boolean)
      .join(' → ')
    if (newItinerary.Cities.length > 3) {
      destinations += '...'
    }
  } else {
    const oldItinerary = itinerary as ItineraryResponse
    overview = oldItinerary.overview
    // Get destinations from days
    destinations = oldItinerary.days
      .slice(0, 3)
      .map(day => (day.title ? day.title.split(' ').pop() : null))
      .filter(Boolean)
      .join(' → ')
    if (oldItinerary.days.length > 3) {
      destinations += '...'
    }
  }

  return (
    <Card className="w-full max-w-md border-l-4 border-l-teal-500">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            {overview.destination || overview.destination_location || 'Trip Itinerary'}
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
              {destinations || 'Multiple destinations'}
            </span>
          </div>

          {/* Photo Preview */}
          {overview.image_urls && overview.image_urls.length > 0 && (
            <div className="flex gap-1 overflow-hidden rounded-md">
              {overview.image_urls.slice(0, 3).map((url: string, index: number) => (
                <img
                  key={index}
                  src={url}
                  alt={`${overview.destination || overview.destination_location || 'Trip'} preview`}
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

          {/* Budget Info for New Format */}
          {isNewFormat && (overview as any).Estimated_overall_cost && (
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <span className="font-medium">Budget:</span>
              <span>${(overview as any).Estimated_overall_cost}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2">
            {/* Save Itinerary Button */}
            <Button 
              onClick={handleSaveItinerary}
              disabled={isSaving || isSaved}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              size="sm"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saving...
                </>
              ) : isSaved ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Itinerary
                </>
              )}
            </Button>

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
        </div>
      </CardContent>
    </Card>
  )
}
