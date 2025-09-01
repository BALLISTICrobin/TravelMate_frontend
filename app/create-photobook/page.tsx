"use client"

import React, { useState, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, X, Upload, BookOpen, Loader2, Camera, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"
import { PhotobookCard } from "@/components/photobook-card"
import { addLocalPhotobook } from "@/lib/photobook-api"
import { Footer } from "@/components/footer"
// Removed ProtectedRoute for development
// import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

interface Day {
  id: string
  description: string
  images: File[]
  imageUrls: string[]
}

interface PhotobookResponse {
  status: string
  message: string
  results: {
    [key: string]: string[]
  }
  processing_stats: {
    [key: string]: any
  }
}

function CreatePhotobookPageContent() {
  const [days, setDays] = useState<Day[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [photobookResult, setPhotobookResult] = useState<PhotobookResponse | null>(null)
  const [showFlipbook, setShowFlipbook] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})
  

  const addDay = () => {
    const newDay: Day = {
      id: `day${days.length + 1}`,
      description: '',
      images: [],
      imageUrls: []
    }
    setDays([...days, newDay])
  }

  const removeDay = (dayId: string) => {
    setDays(days.filter(day => day.id !== dayId))
  }

  const updateDayDescription = (dayId: string, description: string) => {
    setDays(days.map(day => 
      day.id === dayId ? { ...day, description } : day
    ))
  }

  const handleImageUpload = (dayId: string, files: FileList) => {
    const newFiles = Array.from(files)
    const newUrls = newFiles.map(file => URL.createObjectURL(file))
    
    setDays(days.map(day => 
      day.id === dayId 
        ? { 
            ...day, 
            images: [...day.images, ...newFiles],
            imageUrls: [...day.imageUrls, ...newUrls]
          }
        : day
    ))
  }

  const removeImage = (dayId: string, imageIndex: number) => {
    setDays(days.map(day => 
      day.id === dayId 
        ? {
            ...day,
            images: day.images.filter((_, index) => index !== imageIndex),
            imageUrls: day.imageUrls.filter((_, index) => index !== imageIndex)
          }
        : day
    ))
  }

  const generatePhotobook = async () => {
    if (days.length === 0) {
      setError('Please add at least one day to generate a photobook.')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const formData = new FormData()
      
      // Add days data
      days.forEach((day, index) => {
        formData.append(`day${index + 1}_description`, day.description)
        day.images.forEach((image, imgIndex) => {
          formData.append(`day${index + 1}_images`, image)
        })
      })

      const response = await fetch('/api/photobook/generate', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to generate photobook')
      }

      const result: PhotobookResponse = await response.json()
      setPhotobookResult(result)
      
      // Save to local storage
      const photobookData = {
        id: `pb_${Date.now()}`,
        title: `Travel Photobook ${new Date().toLocaleDateString()}`,
        subtitle: `${days.length} Days of Memories`,
        coverImage: result.results['Front Cover']?.[0] || '/placeholder.jpg',
        totalDays: days.length,
        totalPhotos: days.reduce((sum, day) => sum + day.images.length, 0),
        createdAt: new Date().toISOString().split('T')[0],
        status: 'ready' as const,
        results: result.results,
        tags: ['Travel', 'AI Generated']
      }
      
      addLocalPhotobook(photobookData)
      
    } catch (error) {
      console.error('Error generating photobook:', error)
      setError('Failed to generate photobook. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
            <Camera className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Create Your Photobook
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload your travel photos and let our AI create a beautiful photobook with automatic organization and storytelling.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Sidebar - Instructions */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Sparkles className="w-5 h-5 mr-2 text-blue-500" />
                  How it works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
                  <div>
                    <h4 className="font-medium text-gray-900">Add Days</h4>
                    <p className="text-sm text-gray-600">Create sections for each day of your trip</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                  <div>
                    <h4 className="font-medium text-gray-900">Upload Photos</h4>
                    <p className="text-sm text-gray-600">Add photos for each day with descriptions</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                  <div>
                    <h4 className="font-medium text-gray-900">Generate</h4>
                    <p className="text-sm text-gray-600">Let AI create your beautiful photobook</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Days Section */}
            <div className="space-y-6">
              {days.map((day, index) => (
                <Card key={day.id} className="border-0 shadow-xl bg-white/90 backdrop-blur-sm overflow-hidden group hover:shadow-2xl transition-all duration-300 ring-1 ring-gray-200/50">
                  <CardHeader className="pb-4 border-b border-blue-200/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-105">
                          <span className="text-white font-bold text-base">{index + 1}</span>
                        </div>
                        <CardTitle className="text-xl font-bold text-gray-800">
                          Day {index + 1}
                        </CardTitle>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDay(day.id)}
                        className="text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl p-2 transition-all duration-200"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6 bg-gradient-to-br from-gray-50/50 to-blue-50/30">
                    {/* Description */}
                    <div className="space-y-3">
                      <Label htmlFor={`desc-${day.id}`} className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        Describe your day
                      </Label>
                      <Textarea
                        id={`desc-${day.id}`}
                        placeholder="What did you do on this day? Where did you go? Share your memorable moments..."
                        value={day.description}
                        onChange={(e) => updateDayDescription(day.id, e.target.value)}
                        className="resize-none border-2 border-blue-200/50 bg-white shadow-sm rounded-xl p-4 focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all duration-200"
                        rows={3}
                      />
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Camera className="w-4 h-4 text-purple-600" />
                        Photos
                      </Label>
                      <div>
                        <input
                          ref={(el) => { fileInputRefs.current[day.id] = el }}
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => e.target.files && handleImageUpload(day.id, e.target.files)}
                          className="hidden"
                        />
                        <Button
                          variant="outline"
                          onClick={() => fileInputRefs.current[day.id]?.click()}
                          className="w-full border-dashed border-2 border-blue-400/60 hover:border-blue-500 bg-gradient-to-br from-blue-50 via-white to-purple-50 hover:from-blue-100 hover:to-purple-100 h-32 text-gray-600 hover:text-blue-700 rounded-2xl transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                          <div className="flex flex-col items-center space-y-2">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                              <Upload className="w-6 h-6 text-white" />
                            </div>
                            <span className="font-semibold">Upload Photos</span>
                            <span className="text-xs text-gray-500">Drag & drop or click to browse</span>
                          </div>
                        </Button>
                      </div>

                      {/* Uploaded Images */}
                      {day.imageUrls.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4 p-3 bg-gray-50/50 rounded-xl border border-gray-200/50">
                          {day.imageUrls.map((url, index) => (
                            <div key={index} className="relative group">
                              <div className="relative overflow-hidden rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 border-2 border-white">
                                <img
                                  src={url}
                                  alt={`Day ${index + 1} photo ${index + 1}`}
                                  className="w-full h-24 object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                              </div>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => removeImage(day.id, index)}
                                className="absolute -top-2 -right-2 w-7 h-7 p-0 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg rounded-full bg-red-500 hover:bg-red-600 border-2 border-white"
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Add Day Button */}
              <Button
                variant="outline"
                onClick={addDay}
                className="w-full border-dashed border-2 border-blue-400/60 hover:border-blue-500 bg-gradient-to-br from-blue-50 via-white to-purple-50 hover:from-blue-100 hover:to-purple-100 h-20 text-gray-600 hover:text-blue-700 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Plus className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-semibold">Add Another Day</span>
                </div>
              </Button>
            </div>

            {/* Error Alert */}
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {/* Generate Button */}
            <div className="flex justify-center pt-8">
              <Button
                onClick={generatePhotobook}
                disabled={isProcessing || days.length === 0}
                size="lg"
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 hover:from-blue-600 hover:via-purple-600 hover:to-cyan-600 text-white px-12 py-6 text-lg font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                    Generating Your Photobook...
                  </>
                ) : (
                  <>
                    <BookOpen className="w-6 h-6 mr-3" />
                    Generate Photobook
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {photobookResult && (
          <div className="mt-12 space-y-8">
            <Separator />
            
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                🎉 Your Photobook is Ready!
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Your beautiful travel photobook has been generated successfully.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Flipbook Viewer */}
              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center text-xl">
                    <BookOpen className="w-5 h-5 mr-2 text-blue-500" />
                    Preview Your Photobook
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                    {showFlipbook && photobookResult?.results ? (
                      <ReactFlipbookViewer 
                        photobookData={{
                          title: `Travel Photobook ${new Date().toLocaleDateString()}`,
                          subtitle: `${days.length} Days of Memories`,
                          results: photobookResult.results
                        }}
                        onClose={() => setShowFlipbook(false)}
                      />
                    ) : (
                      <Button
                        onClick={() => setShowFlipbook(true)}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        <BookOpen className="w-4 h-4 mr-2" />
                        Open Flipbook
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Photobook Stats */}
              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center text-xl">
                    <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
                    Photobook Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">Total Days</span>
                    <Badge variant="secondary">{days.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">Total Photos</span>
                    <Badge variant="secondary">
                      {days.reduce((sum, day) => sum + day.images.length, 0)}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">Pages Generated</span>
                    <Badge variant="secondary">
                      {photobookResult?.results ? Object.keys(photobookResult.results).length : 0}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600">Status</span>
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                      ✓ Ready
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}

export default function CreatePhotobookPage() {
  // Removed ProtectedRoute wrapper for development
  return <CreatePhotobookPageContent />
}

