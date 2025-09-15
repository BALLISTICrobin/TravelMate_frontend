"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Calendar, Users, MapPin } from "lucide-react"
import { ItineraryResponse, NewTravelItinerary, Activity } from "@/lib/types"
import { ItineraryDisplay } from "@/components/itinerary-display"
import { EnhancedItineraryDisplay } from "@/components/enhanced-itinerary-display"
import { AccommodationDetail } from "@/components/accommodation-detail"
import { ActivityDetail } from "@/components/activity-detail"
import { EnhancedRouteMap } from "@/components/enhanced-route-map"

type DetailView = 'itinerary' | 'accommodation' | 'activity'

interface DetailState {
  view: DetailView
  data?: any
  cityIndex?: number
}

export default function ItineraryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [itinerary, setItinerary] = useState<ItineraryResponse | NewTravelItinerary | null>(null)
  const [loading, setLoading] = useState(true)
  const [detailState, setDetailState] = useState<DetailState>({ view: 'itinerary' })
  const [selectedCity, setSelectedCity] = useState<number | undefined>(undefined)
  const [selectedLocation, setSelectedLocation] = useState<any>(undefined)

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

  // Check if it's the new format
  const isNewFormat = 'Cities' in itinerary
  let overview: any

  if (isNewFormat) {
    overview = (itinerary as NewTravelItinerary).overview
  } else {
    overview = (itinerary as ItineraryResponse).overview
  }

  const handleAccommodationSelect = (accommodation: any, cityIndex: number) => {
    setDetailState({ 
      view: 'accommodation', 
      data: accommodation, 
      cityIndex 
    })
    setSelectedLocation({
      latitude: accommodation.geocode.latitude,
      longitude: accommodation.geocode.longitude,
      name: accommodation.name,
      type: 'accommodation'
    } as any)
  }

  const handleActivitySelect = (activity: Activity, cityIndex: number) => {
    setDetailState({ 
      view: 'activity', 
      data: activity, 
      cityIndex 
    })
    if (activity.geocode) {
      setSelectedLocation({
        latitude: activity.geocode.latitude,
        longitude: activity.geocode.longitude,
        name: activity.title,
        type: 'activity'
      } as any)
    }
  }

  const handleCitySelect = (cityIndex: number) => {
    setSelectedCity(cityIndex)
    setSelectedLocation(undefined)
  }

  const handleBackToItinerary = () => {
    setDetailState({ view: 'itinerary' })
    setSelectedLocation(undefined)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // Check if we should return to a specific session
                const returnToSessionId = sessionStorage.getItem('returnToSessionId')
                if (returnToSessionId) {
                  sessionStorage.removeItem('returnToSessionId')
                  router.push(`/chat?session=${returnToSessionId}`)
                } else {
                  router.push('/chat')
                }
              }}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Chat
            </Button>
            <div className="border-l border-gray-300 pl-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {overview.destination || overview.destination_location || 'Trip Itinerary'}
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
            {/* Dynamic Content Based on Detail State */}
            {detailState.view === 'itinerary' && (
              <>
                {isNewFormat ? (
                  <EnhancedItineraryDisplay 
                    itinerary={itinerary as NewTravelItinerary}
                    onCitySelect={handleCitySelect}
                    onAccommodationSelect={handleAccommodationSelect}
                    onActivitySelect={handleActivitySelect}
                  />
                ) : (
                  <ItineraryDisplay itinerary={itinerary as ItineraryResponse} showOverview={true} showEmbeddedMap={false} />
                )}
              </>
            )}
            
            {detailState.view === 'accommodation' && detailState.data && (
              <AccommodationDetail
                accommodation={detailState.data}
                cityName={isNewFormat ? (itinerary as NewTravelItinerary).Cities[detailState.cityIndex || 0]?.travel.to : 'City'}
                onBack={handleBackToItinerary}
              />
            )}
            
            {detailState.view === 'activity' && detailState.data && (
              <ActivityDetail
                activity={detailState.data}
                cityName={isNewFormat ? (itinerary as NewTravelItinerary).Cities[detailState.cityIndex || 0]?.travel.to : 'City'}
                onBack={handleBackToItinerary}
              />
            )}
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
            <div className="flex-1 min-h-[560px]">
              <EnhancedRouteMap 
                itinerary={itinerary}
                selectedCity={selectedCity}
                selectedLocation={selectedLocation}
                onLocationSelect={(location) => {
                  setSelectedLocation(location)
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
