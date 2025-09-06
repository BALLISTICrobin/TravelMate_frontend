"use client"

import React, { useState, useEffect } from "react"
import { MapPin, Navigation, Plane, Train, Car } from "lucide-react"
import { NewTravelItinerary, Activity } from "@/lib/types"

interface EnhancedTripMapProps {
  itinerary?: NewTravelItinerary
  selectedCity?: number
  selectedLocation?: {
    latitude: number
    longitude: number
    name: string
  }
  onLocationSelect?: (location: any) => void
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

const getTravelIcon = (option: string) => {
  switch (option?.toLowerCase()) {
    case 'flight':
    case 'plane':
      return <Plane className="w-4 h-4" />
    case 'train':
      return <Train className="w-4 h-4" />
    case 'car':
    case 'drive':
      return <Car className="w-4 h-4" />
    default:
      return <Navigation className="w-4 h-4" />
  }
}

export function EnhancedTripMap({ 
  itinerary, 
  selectedCity, 
  selectedLocation,
  onLocationSelect 
}: EnhancedTripMapProps) {
  const [mapCenter, setMapCenter] = useState({ lat: 51.5074, lng: -0.1278 }) // Default to London
  const [mapZoom, setMapZoom] = useState(6)

  useEffect(() => {
    if (selectedLocation) {
      // Zoom to specific location
      setMapCenter({ lat: selectedLocation.latitude, lng: selectedLocation.longitude })
      setMapZoom(15)
    } else if (itinerary && selectedCity !== undefined && selectedCity >= 0) {
      // Zoom to selected city
      const city = itinerary.Cities[selectedCity]
      if (city?.Accomodation?.geocode) {
        setMapCenter({ 
          lat: city.Accomodation.geocode.latitude, 
          lng: city.Accomodation.geocode.longitude 
        })
        setMapZoom(12)
      }
    } else if (itinerary) {
      // Show overall trip route with proper bounds
      const validCities = itinerary.Cities.filter(city => 
        city.Accomodation?.geocode?.latitude && city.Accomodation?.geocode?.longitude
      )
      if (validCities.length > 0) {
        const avgLat = validCities.reduce((sum, city) => sum + city.Accomodation.geocode.latitude, 0) / validCities.length
        const avgLng = validCities.reduce((sum, city) => sum + city.Accomodation.geocode.longitude, 0) / validCities.length
        setMapCenter({ lat: avgLat, lng: avgLng })
        setMapZoom(8) // Better zoom level for multi-city view
      }
    }
  }, [itinerary, selectedCity, selectedLocation])

  // Generate all points of interest for the map
  const getAllLocations = () => {
    if (!itinerary) return []
    
    const locations: any[] = []
    
    itinerary.Cities.forEach((city, cityIndex) => {
      // Add accommodation
      if (city.Accomodation?.geocode) {
        locations.push({
          type: 'accommodation',
          name: city.Accomodation.name,
          city: city.travel.to,
          latitude: city.Accomodation.geocode.latitude,
          longitude: city.Accomodation.geocode.longitude,
          cityIndex,
          data: city.Accomodation
        })
      }
      
      // Add activities
      city.days.forEach(day => {
        day.activities.forEach(activity => {
          if (activity.geocode) {
            locations.push({
              type: 'activity',
              name: activity.title,
              city: city.travel.to,
              latitude: activity.geocode.latitude,
              longitude: activity.geocode.longitude,
              cityIndex,
              data: activity,
              tag: activity.tag
            })
          }
        })
      })
    })
    
    return locations
  }

  const allLocations = getAllLocations()

  if (!itinerary && !selectedLocation) {
    return (
      <div className="h-full bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-400" />
          <p className="text-gray-600">No location data available</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full bg-white rounded-lg overflow-hidden relative">
      {/* Map Header */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
          {selectedLocation ? (
            <div className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-purple-600" />
              <div>
                <h3 className="font-medium text-gray-900">{selectedLocation.name}</h3>
                <p className="text-sm text-gray-600">
                  {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </p>
              </div>
            </div>
          ) : selectedCity !== undefined && itinerary ? (
            <div className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-teal-600" />
              <div>
                <h3 className="font-medium text-gray-900">{itinerary.Cities[selectedCity]?.travel.to}</h3>
                <p className="text-sm text-gray-600">City Overview</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Navigation className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="font-medium text-gray-900">Trip Route</h3>
                <p className="text-sm text-gray-600">{itinerary?.overview.start_location} → {itinerary?.overview.destination_location}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mock Map Display */}
      <div className="h-full bg-gradient-to-br from-blue-50 via-green-50 to-blue-100 relative">
        {/* Map visualization placeholder */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 bg-white/80 rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
              <MapPin className="w-12 h-12 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Interactive Map</h3>
            <p className="text-sm text-gray-600 mb-4">
              {selectedLocation ? 
                `Showing: ${selectedLocation.name}` :
                selectedCity !== undefined && itinerary ?
                `Showing: ${itinerary.Cities[selectedCity]?.travel.to}` :
                'Full trip route overview'
              }
            </p>
            <div className="text-xs text-gray-500">
              Lat: {mapCenter.lat.toFixed(4)}, Lng: {mapCenter.lng.toFixed(4)} | Zoom: {mapZoom}x
            </div>
          </div>
        </div>

        {/* Route indicators for trip overview */}
        {!selectedLocation && !selectedCity && itinerary && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
              <h4 className="font-medium text-gray-900 mb-2">Travel Route</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <span className="font-medium">{itinerary.overview.start_location}</span>
                  <span className="text-gray-500">Start</span>
                </div>
                {itinerary.Cities.map((city, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    {getTravelIcon(city.travel.option)}
                    <span className="font-medium">{city.travel.to}</span>
                    <span className="text-gray-500">
                      {city.travel.estimate_time}h by {city.travel.option}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* City activities for city view */}
        {selectedCity !== undefined && itinerary && !selectedLocation && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg max-h-32 overflow-y-auto">
              <h4 className="font-medium text-gray-900 mb-2">Points of Interest</h4>
              <div className="space-y-1">
                {itinerary.Cities[selectedCity]?.days.flatMap(day => 
                  day.activities.map((activity, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-white/50 p-1 rounded"
                      onClick={() => onLocationSelect && activity.geocode && onLocationSelect({
                        latitude: activity.geocode.latitude,
                        longitude: activity.geocode.longitude,
                        name: activity.title
                      })}
                    >
                      <div className="text-base">{activity.tag === 'attraction' ? '🎯' : activity.tag === 'activity' ? '🎪' : '📍'}</div>
                      <span className="truncate">{activity.title}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
