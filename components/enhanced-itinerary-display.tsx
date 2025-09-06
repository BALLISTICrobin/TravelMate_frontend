"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  MapPin, 
  Calendar, 
  Users, 
  Star, 
  Clock, 
  ExternalLink, 
  Plane, 
  Car, 
  Train, 
  Bus,
  ArrowLeft,
  Wifi,
  Coffee,
  Car as CarIcon,
  Utensils
} from "lucide-react"
import Image from "next/image"
import { NewTravelItinerary, City, Activity } from "@/lib/types"

interface EnhancedItineraryDisplayProps {
  itinerary: NewTravelItinerary
  onCitySelect?: (cityIndex: number) => void
  onAccommodationSelect?: (accommodation: any, cityIndex: number) => void
  onActivitySelect?: (activity: Activity, cityIndex: number) => void
}

const getTravelIcon = (option: string) => {
  switch (option?.toLowerCase()) {
    case 'flight':
    case 'plane':
      return <Plane className="w-5 h-5" />
    case 'train':
      return <Train className="w-5 h-5" />
    case 'bus':
      return <Bus className="w-5 h-5" />
    case 'car':
    case 'drive':
      return <Car className="w-5 h-5" />
    default:
      return <MapPin className="w-5 h-5" />
  }
}

const getActivityIcon = (tag: string) => {
  switch (tag?.toLowerCase()) {
    case 'attraction':
      return '🎯'
    case 'activity':
      return '🎪'
    case 'restaurant':
      return '🍽️'
    default:
      return '📍'
  }
}

export function EnhancedItineraryDisplay({ 
  itinerary, 
  onCitySelect,
  onAccommodationSelect,
  onActivitySelect 
}: EnhancedItineraryDisplayProps) {
  const [selectedTab, setSelectedTab] = useState(itinerary.Cities[0]?.travel.to || "0")
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null)

  // Debug logging
  console.log('Enhanced Itinerary Display - itinerary:', itinerary)
  console.log('Cities count:', itinerary.Cities?.length)
  console.log('Overview:', itinerary.overview)

  const handleTabChange = (value: string) => {
    setSelectedTab(value)
    const cityIndex = itinerary.Cities.findIndex(city => city.travel.to === value)
    if (cityIndex !== -1 && onCitySelect) {
      onCitySelect(cityIndex)
    }
  }

  return (
    <div className="space-y-6">
      {/* Trip Overview Card - Matching Screenshot Design */}
      <Card className="overflow-hidden bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 border-0 shadow-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="w-5 h-5 text-teal-600" />
            <h2 className="text-lg font-semibold text-gray-900">Trip Overview</h2>
          </div>
        </CardHeader>
        <CardContent>
          {/* Image Grid - Matching Screenshot Layout */}
          <div className="grid grid-cols-4 gap-2 mb-4 h-64">
            {/* Main large image - takes 2x2 grid */}
            <div className="col-span-2 row-span-2">
              <img
                src={itinerary.overview.image_urls[0] || "/placeholder.jpg"}
                alt="Main destination"
                className="w-full h-full object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setFullscreenImage(itinerary.overview.image_urls[0])}
              />
            </div>
            {/* Top right image */}
            <div className="col-span-2">
              <img
                src={itinerary.overview.image_urls[1] || "/placeholder.jpg"}
                alt="Destination 2"
                className="w-full h-full object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setFullscreenImage(itinerary.overview.image_urls[1])}
              />
            </div>
            {/* Bottom right - two smaller images */}
            <div className="col-span-1">
              <img
                src={itinerary.overview.image_urls[2] || "/placeholder.jpg"}
                alt="Destination 3"
                className="w-full h-full object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setFullscreenImage(itinerary.overview.image_urls[2])}
              />
            </div>
            <div className="col-span-1 relative">
              <img
                src={itinerary.overview.image_urls[3] || "/placeholder.jpg"}
                alt="Destination 4"
                className="w-full h-full object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setFullscreenImage(itinerary.overview.image_urls[3])}
              />
              {/* Show +N more overlay if there are more images */}
              {itinerary.overview.image_urls.length > 4 && (
                <div 
                  className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center cursor-pointer hover:bg-opacity-60 transition-opacity"
                  onClick={() => setFullscreenImage(itinerary.overview.image_urls[4])}
                >
                  <span className="text-white font-semibold text-lg">
                    +{itinerary.overview.image_urls.length - 4} more
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Trip Details */}
          <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span className="font-medium text-gray-900">{itinerary.overview.destination_location}</span>
              </div>
              <Badge variant="secondary" className="bg-teal-100 text-teal-800">
                {itinerary.overview.duration_days} days
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{itinerary.overview.start_date} to {itinerary.overview.end_date}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{itinerary.overview.people_count} travelers</span>
              </div>
            </div>
            
            <p className="text-gray-700 text-sm leading-relaxed">
              {itinerary.overview.summary}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* City Tabs */}
      <Tabs value={selectedTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${itinerary.Cities.length}, 1fr)` }}>
          {itinerary.Cities.map((city, index) => (
            <TabsTrigger key={index} value={city.travel.to} className="text-sm">
              {city.travel.to}
            </TabsTrigger>
          ))}
        </TabsList>

        {itinerary.Cities.map((city, cityIndex) => (
          <TabsContent key={cityIndex} value={city.travel.to} className="space-y-6 mt-6">
            
            {/* Travel Card */}
            <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getTravelIcon(city.travel.option)}
                    <div>
                      <h3 className="font-semibold text-gray-900">Travel to {city.travel.to}</h3>
                      <p className="text-sm text-gray-600">From {city.travel.from}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {city.travel.option}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span>{city.travel.estimate_time}h</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="text-gray-500">$</span>
                      <span className="font-medium">{city.travel.estimate_price}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Accommodation Card */}
            <Card 
              className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onAccommodationSelect && onAccommodationSelect(city.Accomodation, cityIndex)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{city.Accomodation.name}</h3>
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{city.Accomodation.rating}</span>
                        <span className="text-sm text-gray-500">({city.Accomodation.review_count} reviews)</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{city.Accomodation.description}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-lg font-semibold text-green-600">
                      ${city.Accomodation.price.amount}
                    </div>
                    <div className="text-sm text-gray-500">per night</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">{city.travel.to}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">{city.Accomodation.guests} guests</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {city.Accomodation.amenities.slice(0, 3).map((amenity, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
                {city.Accomodation.image_urls && city.Accomodation.image_urls.length > 0 && (
                  <div className="flex space-x-2 mt-3">
                    {city.Accomodation.image_urls.slice(0, 3).map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`${city.Accomodation.name} ${idx + 1}`}
                        className="w-16 h-12 object-cover rounded"
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Days/Activities */}
            {city.days.map((day, dayIndex) => (
              <Card key={dayIndex} className="border-l-4 border-l-purple-500 shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{day.title}</h3>
                      <p className="text-sm text-gray-600">{day.date} • {day.day_number}</p>
                    </div>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                      {day.activities.length} activities
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700 mt-2">{day.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {day.activities.map((activity, activityIndex) => (
                      <Card 
                        key={activityIndex}
                        className="border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer"
                        onClick={() => onActivitySelect && onActivitySelect(activity, cityIndex)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-3">
                            {/* Mini rounded corner image */}
                            <div className="flex-shrink-0">
                              <img
                                src={activity.image_urls?.[0] || "/placeholder.jpg"}
                                alt={activity.title}
                                className="w-12 h-12 object-cover rounded-lg"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900 mb-1">{activity.title}</h4>
                                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{activity.description}</p>
                                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                                    <div className="flex items-center space-x-1">
                                      <Clock className="w-3 h-3" />
                                      <span>{activity.minimum_duration}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                      <span>{activity.Ratings}</span>
                                      <span>({activity.NumberOfReview} reviews)</span>
                                    </div>
                                  </div>
                                </div>
                                <Badge variant="secondary" className="text-xs ml-2">
                                  {activity.tag}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        ))}
      </Tabs>

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setFullscreenImage(null)}
        >
          <div className="relative max-w-screen-lg max-h-screen">
            <img
              src={fullscreenImage}
              alt="Fullscreen view"
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setFullscreenImage(null)}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70 transition-opacity"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
