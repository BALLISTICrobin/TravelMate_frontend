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

export default function PhotobookPage() {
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

  const handleImageUpload = async (dayId: string, files: FileList) => {
    const day = days.find(d => d.id === dayId)
    if (!day) return

    const newImages = Array.from(files)
    const imageUrls: string[] = []

    // Upload images to a temporary service or convert to base64
    for (const image of newImages) {
      const url = URL.createObjectURL(image)
      imageUrls.push(url)
    }

    setDays(days.map(d => 
      d.id === dayId 
        ? { ...d, images: [...d.images, ...newImages], imageUrls: [...d.imageUrls, ...imageUrls] }
        : d
    ))
  }

  const removeImage = (dayId: string, imageIndex: number) => {
    setDays(days.map(day => {
      if (day.id === dayId) {
        const newImages = [...day.images]
        const newImageUrls = [...day.imageUrls]
        newImages.splice(imageIndex, 1)
        newImageUrls.splice(imageIndex, 1)
        return { ...day, images: newImages, imageUrls: newImageUrls }
      }
      return day
    }))
  }

  const uploadImageToImgBB = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('image', file)
    
    const response = await fetch('/api/upload-image', {
      method: 'POST',
      body: formData
    })
    
    const result = await response.json()
    if (result.success) {
      return result.url
    }
    throw new Error('Failed to upload image')
  }

  // Covers are now provided by backend; no generation needed

  const processPhotobook = async () => {
    if (days.length === 0) {
      setError('Please add at least one day to your photobook')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Upload all images to ImgBB first
      const processedDays: { [key: string]: { description: string, image_urls: string[] } } = {}
      
      for (const day of days) {
        if (day.images.length === 0) {
          setError(`Day ${day.id} has no images. Please add at least one image.`)
          setIsProcessing(false)
          return
        }

        const uploadedUrls: string[] = []
        for (const image of day.images) {
          try {
            const url = await uploadImageToImgBB(image)
            uploadedUrls.push(url)
          } catch (error) {
            console.error('Failed to upload image:', error)
            // Continue with other images
          }
        }

        processedDays[day.id] = {
          description: day.description || `Day ${day.id.replace('day', '')} of our amazing journey`,
          image_urls: uploadedUrls
        }
      }

      // Send to photobook service
      const response = await fetch('/api/photobook/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          days: processedDays
        })
      })

      if (!response.ok) {
        // Try to parse JSON error first
        let details: any = null
        try {
          details = await response.clone().json()
        } catch (_) {
          // fall back to text
        }
        const errorText = details ? JSON.stringify(details) : await response.text().catch(() => 'No error details')
        console.error(`Server error ${response.status}:`, errorText)
        // Show a clearer message to user
        const msg = details?.details || details?.message || errorText || 'Unexpected server error'
        setError(`Photobook service error (${response.status}): ${msg}`)
        setIsProcessing(false)
        return
      }

      const result: PhotobookResponse = await response.json()

      // Store a temporary photobook entry locally for overview
      const now = new Date()
      const genId = `pb_${now.getTime()}`
      const totalDays = Object.keys(result.results).filter(k => k.toLowerCase().startsWith('day')).length
      const totalPhotos = Object.entries(result.results)
        .filter(([k]) => k.toLowerCase().startsWith('day'))
        .reduce((sum, [, arr]) => sum + (arr?.length || 0), 0)

      const front = result.results["Front Cover"]?.[0] || ''

      addLocalPhotobook({
        id: genId,
        title: "Your Travel Journey",
        subtitle: "AI Generated Photo Memories",
        coverImage: front || '/placeholder.jpg',
        totalDays,
        totalPhotos,
        createdAt: now.toISOString(),
        status: 'ready',
        tags: ['AI', 'Photobook'],
        results: result.results,
      })

      setPhotobookResult(result)
      setShowFlipbook(true)
    } catch (error) {
      console.error('Error processing photobook:', error)
      setError('Failed to process photobook. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl mb-6">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Photobook Generator
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Transform your travel memories into a beautiful, intelligent photobook. 
            Our AI will organize your photos and create stunning collages for each day of your journey.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Days Section */}
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold text-gray-900">Your Journey Days</h2>
            <Button 
              onClick={addDay}
              className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Day
            </Button>
          </div>

          {days.length === 0 ? (
            <Card className="text-center py-12 border-dashed border-2 border-gray-300">
              <CardContent>
                <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Start Your Photobook</h3>
                <p className="text-gray-500 mb-6">Add your first day to begin creating your amazing photobook</p>
                <Button 
                  onClick={addDay}
                  variant="outline"
                  className="border-blue-200 hover:border-blue-300 hover:bg-blue-50"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Day
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {days.map((day, index) => (
                <Card key={day.id} className="border-l-4 border-l-blue-500">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          Day {index + 1}
                        </Badge>
                        <CardTitle className="text-lg">Day {index + 1} of Your Journey</CardTitle>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDay(day.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Description */}
                    <div>
                      <Label htmlFor={`description-${day.id}`} className="text-sm font-medium">
                        Day Description
                      </Label>
                      <Textarea
                        id={`description-${day.id}`}
                        placeholder="Describe what happened on this day of your journey..."
                        value={day.description}
                        onChange={(e) => updateDayDescription(day.id, e.target.value)}
                        className="mt-2 min-h-[100px]"
                      />
                    </div>

                    <Separator />

                    {/* Images */}
                    <div>
                      <Label className="text-sm font-medium mb-3 block">
                        Photos ({day.images.length})
                      </Label>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        {day.imageUrls.map((url, imageIndex) => (
                          <div key={imageIndex} className="relative group">
                            <img
                              src={url}
                              alt={`Day ${index + 1} - Photo ${imageIndex + 1}`}
                              className="w-full h-24 object-cover rounded-lg border-2 border-gray-200"
                            />
                            <Button
                              variant="destructive"
                              size="sm"
                              className="absolute -top-2 -right-2 w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => removeImage(day.id, imageIndex)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                      </div>

                      <input
                        ref={el => { fileInputRefs.current[day.id] = el }}
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files && handleImageUpload(day.id, e.target.files)}
                      />
                      
                      <Button
                        variant="outline"
                        onClick={() => fileInputRefs.current[day.id]?.click()}
                        className="w-full border-dashed border-2 hover:border-blue-300 hover:bg-blue-50"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Photos for Day {index + 1}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Generate Button */}
          {days.length > 0 && (
            <div className="mt-12 text-center">
              <Button
                onClick={processPhotobook}
                disabled={isProcessing || days.some(day => day.images.length === 0)}
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white px-8 py-4 text-lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    Creating Your Photobook...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-3" />
                    Generate AI Photobook
                  </>
                )}
              </Button>
              <p className="text-sm text-gray-500 mt-3">
                This may take a few minutes while our AI processes your photos
              </p>
            </div>
          )}
        </div>

        {/* Flipbook Modal */}
        {showFlipbook && photobookResult && (
          <ReactFlipbookViewer
            photobookData={{
              title: "Your Travel Journey",
              subtitle: "AI Generated Photo Memories",
              results: photobookResult.results
            }}
            onClose={() => setShowFlipbook(false)}
          />
        )}

        {/* Recently created photobook overview (temporary) */}
        {photobookResult && (
          <div className="max-w-4xl mx-auto mt-10">
            <h3 className="text-xl font-semibold mb-4">Saved Photobook</h3>
            <PhotobookCard
              id="temp"
              title="Your Travel Journey"
              subtitle="AI Generated Photo Memories"
              coverImage={photobookResult.results["Front Cover"]?.[0] || '/placeholder.jpg'}
              totalDays={Object.keys(photobookResult.results).filter(k => k.toLowerCase().startsWith('day')).length}
              totalPhotos={Object.entries(photobookResult.results).filter(([k]) => k.toLowerCase().startsWith('day')).reduce((s, [, arr]) => s + (arr?.length || 0), 0)}
              createdAt={new Date().toISOString()}
              status="ready"
              tags={["AI", "Photobook"]}
              onView={() => setShowFlipbook(true)}
              showActions={false}
            />
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
