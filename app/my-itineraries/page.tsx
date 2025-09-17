"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { CalendarDays, MapPin, Users, Eye, Plus, Clock, DollarSign } from "lucide-react"
import { TripAIService } from "@/lib/api"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { toast } from "@/hooks/use-toast"
import { Footer } from "@/components/footer"
import { useRouter } from "next/navigation"

interface SavedItinerary {
  id: number
  userId: string
  metadata: {
    timestamp: string
    message_id: string
    conversation_id: string
  }
  itinerary: {
    intent: string
    message: string
    itinerary: {
      Cities: any[]
      overview: {
        summary: string
        end_date: string
        image_urls: string[]
        start_date: string
        people_count: number
        duration_days: number
        start_location: string
        destination_location: string
        Estimated_overall_cost: number
      }
    }
    sessionId: string
    timestamp: string
    Requirement_options: string[]
  }
  overviewMessage: string
  createdAt: string
}

function MyItinerariesPage() {
  const { user, isLoading: authLoading } = useGoogleAuth()
  const router = useRouter()
  const [itineraries, setItineraries] = useState<SavedItinerary[]>([])
  const [filteredItineraries, setFilteredItineraries] = useState<SavedItinerary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  

  useEffect(() => {
    console.log('Auth state:', { authLoading, user: user?.id, userName: user?.name })
    // Always load itineraries for debugging
    loadItineraries()
  }, [user, authLoading, router])

  useEffect(() => {
    // Always show all itineraries (search removed)
    setFilteredItineraries(itineraries)
  }, [itineraries])

  const loadItineraries = async () => {
    // Skip user check for debugging
    console.log('Loading itineraries for debugging...')

    try {
      setIsLoading(true)
      // Use the authenticated user's ID
      const userId = user?.id
      if (!userId) {
        console.log('No user ID available, skipping itinerary load')
        setIsLoading(false)
        return
      }
      
      const data = await TripAIService.getUserItineraries(userId)
      console.log('Loaded itineraries:', data)
      setItineraries(data || [])
      setFilteredItineraries(data || [])
    } catch (error) {
      console.error('Error loading itineraries:', error)
      toast({
        title: "Error",
        description: "Failed to load your itineraries. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewItinerary = (itinerary: SavedItinerary) => {
    // Store itinerary data in sessionStorage for the detail page
    const data: any = (itinerary as any)?.itinerary?.itinerary || (itinerary as any)?.itinerary
    sessionStorage.setItem('currentItinerary', JSON.stringify(data))
    
    // Navigate to itinerary detail page
    router.push(`/itinerary/${itinerary.id}`)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 mx-auto">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-gray-600 text-lg">Loading your itineraries...</p>
        </div>
      </div>
    )
  }

  // Temporarily disable auth check for debugging
  // if (!user) {
  //   return (
  //     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
  //       <div className="text-center">
  //         <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center mb-4 mx-auto">
  //           <MapPin className="w-8 h-8 text-white" />
  //         </div>
  //         <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h2>
  //         <p className="text-gray-600 text-lg mb-6">You need to sign in to view your saved itineraries.</p>
  //         <Button
  //           onClick={() => router.push('/chat')}
  //           className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg transition-all duration-300"
  //         >
  //           Go to Chat & Sign In
  //         </Button>
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="relative py-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl mb-6">
              <MapPin className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              My Saved Itineraries
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Revisit your amazing travel plans and discover new adventures waiting for you.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Actions */}
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <div className="flex items-center justify-end">
          <Button
            onClick={() => router.push('/chat')}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-2 rounded-xl shadow-lg transition-all duration-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Plan New Trip
          </Button>
        </div>
      </div>

      {/* Itineraries Grid */}
      <div className="max-w-7xl mx-auto px-6 pb-16">
        {filteredItineraries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mb-6 mx-auto">
              <MapPin className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              No saved itineraries yet
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start planning your first trip and save it to see it here.
            </p>
            <Button
              onClick={() => router.push('/chat')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg transition-all duration-300"
            >
              Plan Your First Trip
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItineraries.map((itinerary, index) => {
              const overview = ((itinerary as any)?.itinerary?.itinerary?.overview) 
                || ((itinerary as any)?.itinerary?.overview) 
                || {} as any
              return (
                <motion.div
                  key={itinerary.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm overflow-hidden group">
                    {/* Image Gallery */}
                        {Array.isArray(overview.image_urls) && overview.image_urls.length > 0 && (
                      <div className="relative h-48 overflow-hidden">
                        <div className="flex transition-transform duration-300 group-hover:scale-105">
                              {overview.image_urls.slice(0, 3).map((url: string, imgIndex: number) => (
                            <div key={imgIndex} className="flex-1 h-48">
                              <img
                                src={url}
                                alt={`${overview.destination_location || 'Destination'} preview`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                            {Array.isArray(overview.image_urls) && overview.image_urls.length > 3 && (
                          <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                            +{overview.image_urls.length - 3} more
                          </div>
                        )}
                      </div>
                    )}

                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <CardTitle className="text-lg font-bold text-gray-900 line-clamp-1">
                            {overview.destination_location || 'Trip Itinerary'}
                          </CardTitle>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                            {(overview.duration_days || 1)} day{(overview.duration_days || 1) > 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {overview.summary || itinerary.overviewMessage}
                      </p>
                    </CardHeader>

                    <CardContent className="pt-0 space-y-4">
                      {/* Trip Details */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays className="w-4 h-4" />
                          <span>{overview.start_date} → {overview.end_date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="w-4 h-4" />
                          <span>{overview.people_count} traveler{overview.people_count > 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span className="line-clamp-1">{overview.start_location} → {overview.destination_location}</span>
                        </div>
                        {typeof overview.Estimated_overall_cost !== 'undefined' && overview.Estimated_overall_cost !== null && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <DollarSign className="w-4 h-4" />
                            <span className="font-medium">${overview.Estimated_overall_cost}</span>
                          </div>
                        )}
                      </div>

                      {/* Saved Date */}
                      <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
                        <Clock className="w-3 h-3" />
                        <span>Saved on {formatDate((itinerary as any).createdAt || (itinerary as any)?.metadata?.timestamp || new Date().toISOString())}</span>
                      </div>

                      {/* Action Button */}
                      <Button
                        onClick={() => handleViewItinerary(itinerary)}
                        className="w-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white rounded-xl shadow-md transition-all duration-300"
                        size="sm"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Full Itinerary
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

export default MyItinerariesPage