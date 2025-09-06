"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Clock, 
  ExternalLink,
  Camera,
  Calendar,
  Users
} from "lucide-react"
import { Activity } from "@/lib/types"

interface ActivityDetailProps {
  activity: Activity
  cityName: string
  onBack: () => void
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

const getTagColor = (tag: string) => {
  switch (tag?.toLowerCase()) {
    case 'attraction':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'activity':
      return 'bg-purple-50 text-purple-700 border-purple-200'
    case 'restaurant':
      return 'bg-orange-50 text-orange-700 border-orange-200'
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200'
  }
}

export function ActivityDetail({ activity, cityName, onBack }: ActivityDetailProps) {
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

      {/* Activity Header */}
      <Card className="border-l-4 border-l-purple-500 shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <div className="text-3xl">{getActivityIcon(activity.tag)}</div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{activity.title}</h1>
                  <Badge variant="outline" className={getTagColor(activity.tag)}>
                    {activity.tag}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 mb-3">
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-lg font-semibold">{activity.Ratings}</span>
                  <span className="text-gray-600">({activity.NumberOfReview} reviews)</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{activity.address}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{activity.minimum_duration}</span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Activity Images */}
      {activity.image_urls && activity.image_urls.length > 0 && (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Camera className="w-5 h-5 mr-2 text-gray-600" />
              Photos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activity.image_urls.map((url: string, index: number) => (
                <img
                  key={index}
                  src={url}
                  alt={`${activity.title} ${index + 1}`}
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
          <CardTitle className="text-lg">About This Experience</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{activity.description}</p>
        </CardContent>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Visit Information */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Visit Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">Duration</span>
              </div>
              <span className="text-sm text-gray-700">{activity.minimum_duration}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">Location</span>
              </div>
              <span className="text-sm text-gray-700">{cityName}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">Reviews</span>
              </div>
              <span className="text-sm text-gray-700">{activity.NumberOfReview} reviews</span>
            </div>
          </CardContent>
        </Card>

        {/* Rating Breakdown */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Guest Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-4">
              <div className="text-4xl font-bold text-yellow-500 mb-2">{activity.Ratings}</div>
              <div className="flex items-center justify-center space-x-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-5 h-5 ${i < Math.floor(activity.Ratings) 
                      ? 'fill-yellow-400 text-yellow-400' 
                      : 'text-gray-300'}`} 
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600">Based on {activity.NumberOfReview} reviews</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Experience</span>
                <span className="font-medium">Excellent</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Value for Money</span>
                <span className="font-medium">Very Good</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Accessibility</span>
                <span className="font-medium">Good</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Booking Actions */}
      <Card className="shadow-md bg-gradient-to-r from-purple-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Ready to Experience This?</h3>
              <p className="text-sm text-gray-600">Book your spot at {activity.title}</p>
            </div>
            <div className="flex space-x-3">
              <Button 
                onClick={() => window.open(activity.booking_url, '_blank')}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Book Experience
              </Button>
              <Button variant="outline" className="border-purple-200 text-purple-700 hover:bg-purple-50">
                <Calendar className="w-4 h-4 mr-2" />
                Check Availability
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
