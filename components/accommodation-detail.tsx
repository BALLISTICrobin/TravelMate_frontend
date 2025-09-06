"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Users, 
  Phone, 
  ExternalLink,
  Wifi,
  Car,
  Coffee,
  Utensils,
  Bed,
  CreditCard
} from "lucide-react"

interface AccommodationDetailProps {
  accommodation: any
  cityName: string
  onBack: () => void
}

const getAmenityIcon = (amenity: string) => {
  const lower = amenity.toLowerCase()
  if (lower.includes('wifi') || lower.includes('internet')) return <Wifi className="w-4 h-4" />
  if (lower.includes('restaurant') || lower.includes('dining')) return <Utensils className="w-4 h-4" />
  if (lower.includes('parking') || lower.includes('car')) return <Car className="w-4 h-4" />
  if (lower.includes('room service') || lower.includes('service')) return <Bed className="w-4 h-4" />
  if (lower.includes('bar') || lower.includes('lounge')) return <Coffee className="w-4 h-4" />
  return null
}

export function AccommodationDetail({ accommodation, cityName, onBack }: AccommodationDetailProps) {
  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button 
        onClick={onBack}
        variant="ghost" 
        size="sm"
        className="text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Itinerary
      </Button>

      {/* Hotel Header */}
      <Card className="border-l-4 border-l-green-500 shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{accommodation.name}</h1>
              <div className="flex items-center space-x-4 mb-3">
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-lg font-semibold">{accommodation.rating}</span>
                  <span className="text-gray-600">({accommodation.review_count} reviews)</span>
                </div>
                <Badge variant="secondary" className="bg-green-50 text-green-700">
                  Hotel
                </Badge>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{accommodation.address}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{accommodation.guests} guests</span>
                </div>
                {accommodation.phone && (
                  <div className="flex items-center space-x-1">
                    <Phone className="w-4 h-4" />
                    <span>{accommodation.phone}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-600">
                ${accommodation.price.amount}
              </div>
              <div className="text-sm text-gray-500">per night</div>
              <div className="text-xs text-gray-400 mt-1">{accommodation.price.currency}</div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Hotel Images */}
      {accommodation.image_urls && accommodation.image_urls.length > 0 && (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Photos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accommodation.image_urls.map((url: string, index: number) => (
                <img
                  key={index}
                  src={url}
                  alt={`${accommodation.name} ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg hover:scale-105 transition-transform cursor-pointer"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Description */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">About This Hotel</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{accommodation.description}</p>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Amenities & Services</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {accommodation.amenities.map((amenity: string, index: number) => (
              <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                {getAmenityIcon(amenity)}
                <span className="text-sm text-gray-700">{amenity}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Booking Actions */}
      <Card className="shadow-md bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Ready to Book?</h3>
              <p className="text-sm text-gray-600">Secure your stay at {accommodation.name}</p>
            </div>
            <div className="flex space-x-3">
              <Button 
                onClick={() => window.open(accommodation.booking_url, '_blank')}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Book Now
              </Button>
              <Button variant="outline" className="border-green-200 text-green-700 hover:bg-green-50">
                <CreditCard className="w-4 h-4 mr-2" />
                Check Rates
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
