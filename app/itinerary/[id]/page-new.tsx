"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Calendar, Users, MapPin } from "lucide-react"
import { ItineraryResponse } from "@/lib/types"
import { ItineraryDisplay } from "@/components/itinerary-display"
import { RouteMap } from "@/components/route-map"

export default function ItineraryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [itinerary, setItinerary] = useState<ItineraryResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get itinerary data from sessionStorage
    const storedItinerary = sessionStorage.getItem('currentItinerary')
    if (storedItinerary) {
      try {
        const parsedItinerary = JSON.parse(storedItinerary)
        setItinerary(parsedItinerary)
      } catch (error) {
        console.error('Error parsing stored itinerary:', error)
        router.push('/chat')
      }
    } else {
      // No itinerary found, redirect to chat
      router.push('/chat')
    }
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading itinerary...</p>
        </div>
      </div>
    )
  }

  if (!itinerary) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Itinerary not found</p>
          <Button onClick={() => router.push('/chat')}>
            Return to Chat
          </Button>
        </div>
      </div>
    )
  }

  const { overview } = itinerary

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/chat')}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Chat
            </Button>
            <div className="border-l border-gray-300 pl-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {overview.destination} Trip
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{overview.start_date} - {overview.end_date}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{overview.people_count} people</span>
                </div>
                <Badge variant="secondary" className="bg-teal-50 text-teal-700">
                  {overview.duration_days} days
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Two Columns */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column - Itinerary */}
        <div className="w-1/2 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-6">
            {/* Overview Card */}
            <Card className="mb-6 border-l-4 border-l-teal-500">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Trip Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {overview.summary}
                </p>
                {overview.image_urls && overview.image_urls.length > 0 && (
                  <div className="mt-4">
                    <div className="grid grid-cols-3 gap-2">
                      {overview.image_urls.slice(0, 6).map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`${overview.destination} highlight`}
                          className="w-full h-20 object-cover rounded-md"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Full Itinerary */}
            <ItineraryDisplay itinerary={itinerary} />
          </div>
        </div>

        {/* Right Column - Route Map */}
        <div className="w-1/2 bg-white overflow-hidden">
          <div className="h-full flex flex-col">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-teal-600" />
                Travel Route
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Interactive map showing your travel route and destinations
              </p>
            </div>
            <div className="flex-1">
              <RouteMap itinerary={itinerary} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
