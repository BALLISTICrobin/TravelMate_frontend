"use client"

import React, { useState, useRef, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Plus, X, Upload, BookOpen, Loader2, Camera, Sparkles, Settings, Info } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"
import { PhotobookCard } from "@/components/photobook-card"
import { addLocalPhotobook, getPhotobookConfiguration, updatePhotobookConfiguration, PhotobookConfiguration } from "@/lib/photobook-api"
import { Footer } from "@/components/footer"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useGoogleAuth } from "@/hooks/use-google-auth"
// Removed ProtectedRoute for development
// import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

interface Day {
  id: string
  title: string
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
  const { user, isSignedIn } = useGoogleAuth()
  const [days, setDays] = useState<Day[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStatus, setProcessingStatus] = useState('')
  const [photobookResult, setPhotobookResult] = useState<PhotobookResponse | null>(null)
  const [generatedPhotobookData, setGeneratedPhotobookData] = useState<any>(null)
  const [showFlipbook, setShowFlipbook] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [configuration, setConfiguration] = useState<PhotobookConfiguration>({
    enable_blur_detection: false,
    enable_similarity_removal: false,
    enable_saliency_crop: true
  })
  const [isLoadingConfig, setIsLoadingConfig] = useState(true)
  const [isSavingConfig, setIsSavingConfig] = useState(false)
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})
  
  // Load current configuration on component mount
  useEffect(() => {
    loadConfiguration()
  }, [])

  const loadConfiguration = async () => {
    try {
      setIsLoadingConfig(true)
      const response = await getPhotobookConfiguration()
      if (response.status === 'success') {
        setConfiguration(response.current_config)
      }
    } catch (error) {
      console.error('Failed to load configuration:', error)
    } finally {
      setIsLoadingConfig(false)
    }
  }

  const saveConfiguration = async () => {
    try {
      setIsSavingConfig(true)
      const response = await updatePhotobookConfiguration(configuration)
      if (response.status === 'success') {
        // Show success feedback
        console.log('Configuration saved successfully')
      }
    } catch (error) {
      console.error('Failed to save configuration:', error)
      setError('Failed to save configuration. Please try again.')
    } finally {
      setIsSavingConfig(false)
    }
  }

  const handleConfigurationChange = (key: keyof PhotobookConfiguration, value: boolean) => {
    setConfiguration(prev => ({
      ...prev,
      [key]: value
    }))
  }
  

  const addDay = () => {
    const newDay: Day = {
      id: `day${days.length + 1}`,
      title: `Day ${days.length + 1}`,
      description: '',
      images: [],
      imageUrls: []
    }
    setDays([...days, newDay])
  }

  const removeDay = (dayId: string) => {
    setDays(days.filter(day => day.id !== dayId))
  }

  const updateDayTitle = (dayId: string, title: string) => {
    setDays(days.map(day => 
      day.id === dayId ? { ...day, title } : day
    ))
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

    // Check if user is signed in
    if (!isSignedIn || !user) {
      setError('You must be signed in to create a photobook. Please sign in and try again.')
      return
    }

    setIsProcessing(true)
    setError(null)
    setProcessingStatus('Uploading images...')

    try {
      // First upload images to get URLs
      const processedDays: { [key: string]: { description: string; image_urls: string[] } } = {}
      
      for (let i = 0; i < days.length; i++) {
        const day = days[i]
        const imageUrls: string[] = []
        
        setProcessingStatus(`Uploading images for ${day.title}... (${i + 1}/${days.length})`)
        
        // Upload each image
        for (const image of day.images) {
          try {
            const formData = new FormData()
            formData.append('image', image)
            
            const uploadResponse = await fetch('/api/upload-image', {
              method: 'POST',
              body: formData
            })
            
            if (uploadResponse.ok) {
              const uploadResult = await uploadResponse.json()
              if (uploadResult.success) {
                console.log('Successfully uploaded image:', uploadResult.url)
                imageUrls.push(uploadResult.url)
              } else {
                console.error('Image upload failed:', uploadResult)
              }
            } else {
              const errorText = await uploadResponse.text()
              console.error('Upload response error:', uploadResponse.status, errorText)
            }
          } catch (uploadError) {
            console.error('Failed to upload image:', uploadError)
          }
        }
        
        if (imageUrls.length > 0) {
          // Use the day title as the key, ensuring it's a valid key
          const dayKey = day.title.trim() || `Day ${i + 1}`
          processedDays[dayKey] = {
            description: day.description || `${dayKey} of our journey`,
            image_urls: imageUrls  // Backend expects underscore format
          }
        }
      }

      if (Object.keys(processedDays).length === 0) {
        throw new Error('No images were successfully uploaded')
      }

      setProcessingStatus('Processing with AI... This may take 5-10 minutes')

      // Get user ID from Google Auth
      const userId = user?.google_id || user?.id
      if (!userId) {
        throw new Error('You must be signed in to create a photobook')
      }

      // Send to photobook processing service
      const response = await fetch('/api/photobook/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c', // Valid dummy JWT
          'X-User-ID': userId
        },
        body: JSON.stringify({ days: processedDays })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to generate photobook')
      }

      const result: PhotobookResponse = await response.json()
      console.log('Backend response:', result)
      
      // Convert the new backend format to our expected format
      const convertedResults: { [key: string]: string[] } = {}
      
      // Add covers
      if (result.results['Front Cover']) {
        convertedResults['Front Cover'] = Array.isArray(result.results['Front Cover']) 
          ? result.results['Front Cover'] 
          : [result.results['Front Cover']]
      }
      
      if (result.results['Back_cover']) {
        convertedResults['Back Cover'] = Array.isArray(result.results['Back_cover']) 
          ? result.results['Back_cover'] 
          : [result.results['Back_cover']]
      }
      
      // Handle days array format
      if (result.results.days && Array.isArray(result.results.days)) {
        result.results.days.forEach((day: any) => {
          if (day.name && day.page_urls) {
            convertedResults[day.name] = day.page_urls
          }
        })
      }
      
      setPhotobookResult({ ...result, results: convertedResults })
      
      // Save to local storage with the converted result format
      const photobookData = {
        id: `pb_${Date.now()}`,
        title: `Travel Photobook ${new Date().toLocaleDateString()}`,
        subtitle: `${days.length} Days of Memories`,
        coverImage: convertedResults['Front Cover']?.[0] || '/placeholder.jpg',
        totalDays: days.length,
        totalPhotos: days.reduce((sum, day) => sum + day.images.length, 0),
        createdAt: new Date().toISOString(),
        status: 'ready' as const,
        results: convertedResults,
        tags: ['Travel', 'AI Generated']
      }
      
      addLocalPhotobook(photobookData)
      
      // Store the generated photobook data to show the card
      setGeneratedPhotobookData(photobookData)
      
      // Photobook generation completed successfully - show the result on the same page
      console.log('Photobook generated successfully!')
      
    } catch (error) {
      console.error('Error generating photobook:', error)
      
      let errorMessage = 'Failed to generate photobook'
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('Timeout')) {
          errorMessage = 'The AI processing is taking longer than expected. This is normal for complex photobooks. Please try again, or try with fewer images.'
        } else if (error.message.includes('Unable to connect')) {
          errorMessage = `Unable to connect to the photobook service. Please make sure the backend is running on ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'}`
        } else {
          errorMessage = error.message
        }
      }
      
      setError(errorMessage)
    } finally {
      setIsProcessing(false)
      setProcessingStatus('')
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
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Configuration & Instructions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Configuration Panel */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-xl">
                  <div className="flex items-center">
                    <Settings className="w-5 h-5 mr-2 text-blue-500" />
                    Configuration
                  </div>
                  {isSavingConfig && <Loader2 className="w-4 h-4 animate-spin" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {isLoadingConfig ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                    <span className="ml-2 text-sm text-gray-600">Loading configuration...</span>
                  </div>
                ) : (
                  <TooltipProvider>
                    <div className="space-y-4">
                      {/* Blur Detection */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="blur-detection" className="text-sm font-medium">
                            Blur Detection
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-4 h-4 text-gray-400" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Remove blurry images automatically</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Switch
                          id="blur-detection"
                          checked={configuration.enable_blur_detection}
                          onCheckedChange={(value) => handleConfigurationChange('enable_blur_detection', value)}
                        />
                      </div>

                      {/* Similarity Removal */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="similarity-removal" className="text-sm font-medium">
                            Similarity Removal
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-4 h-4 text-gray-400" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Remove duplicate or very similar images</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Switch
                          id="similarity-removal"
                          checked={configuration.enable_similarity_removal}
                          onCheckedChange={(value) => handleConfigurationChange('enable_similarity_removal', value)}
                        />
                      </div>

                      {/* Saliency Crop */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="saliency-crop" className="text-sm font-medium">
                            Smart Cropping
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-4 h-4 text-gray-400" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Automatically crop images to focus on important areas</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Switch
                          id="saliency-crop"
                          checked={configuration.enable_saliency_crop}
                          onCheckedChange={(value) => handleConfigurationChange('enable_saliency_crop', value)}
                        />
                      </div>

                      <Button 
                        onClick={saveConfiguration} 
                        className="w-full bg-blue-500 hover:bg-blue-600"
                        disabled={isSavingConfig}
                      >
                        {isSavingConfig ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          'Save Configuration'
                        )}
                      </Button>
                    </div>
                  </TooltipProvider>
                )}
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="border-0 shadow-lg">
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
                    <h4 className="font-medium text-gray-900">Configure AI</h4>
                    <p className="text-sm text-gray-600">Set your preferences for image processing</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                  <div>
                    <h4 className="font-medium text-gray-900">Add Days</h4>
                    <p className="text-sm text-gray-600">Create sections for each day of your trip</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                  <div>
                    <h4 className="font-medium text-gray-900">Upload Photos</h4>
                    <p className="text-sm text-gray-600">Add photos for each day with descriptions</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">4</div>
                  <div>
                    <h4 className="font-medium text-gray-900">Generate</h4>
                    <p className="text-sm text-gray-600">Let AI create your beautiful photobook</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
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
                          {day.title}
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
                    {/* Title */}
                    <div className="space-y-3">
                      <Label htmlFor={`title-${day.id}`} className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-purple-600" />
                        Day Title
                      </Label>
                      <Textarea
                        id={`title-${day.id}`}
                        placeholder="Give this day a memorable title (e.g., 'Exploring the Amazon Jungle', 'City Adventures in London')"
                        value={day.title}
                        onChange={(e) => updateDayTitle(day.id, e.target.value)}
                        className="resize-none border-2 border-purple-200/50 bg-white shadow-sm rounded-xl p-4 focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all duration-200"
                        rows={1}
                      />
                    </div>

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

            {/* Processing Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-blue-900 mb-1">Processing Time</h4>
                  <p className="text-sm text-blue-700">
                    AI photobook generation typically takes 5-10 minutes depending on the number of images. 
                    Please be patient as our AI processes your photos for the best results.
                  </p>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <div className="flex justify-center pt-8">
              <Button
                onClick={generatePhotobook}
                disabled={isProcessing || days.length === 0}
                size="lg"
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 hover:from-blue-600 hover:via-purple-600 hover:to-cyan-600 text-white px-12 py-6 text-lg font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50"
              >
                {isProcessing ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                    <span className="text-sm mt-2 text-gray-600">{processingStatus}</span>
                  </div>
                ) : (
                  <>
                    <BookOpen className="w-6 h-6 mr-3" />
                    Generate Photobook
                  </>
                )}
              </Button>
            </div>

            {/* Processing Info */}
            {!isProcessing && days.length > 0 && !generatedPhotobookData && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900">AI Processing Information</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Our AI will process your images to create a beautiful photobook. This typically takes 5-10 minutes depending on the number of photos. 
                      Your photobook card will appear below once generation is complete.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Generated Photobook Section */}
        {generatedPhotobookData && (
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

            {/* Generated Photobook Card */}
            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <PhotobookCard
                  id={generatedPhotobookData.id}
                  title={generatedPhotobookData.title}
                  subtitle={generatedPhotobookData.subtitle}
                  coverImage={generatedPhotobookData.coverImage}
                  totalDays={generatedPhotobookData.totalDays}
                  totalPhotos={generatedPhotobookData.totalPhotos}
                  createdAt={generatedPhotobookData.createdAt}
                  status={generatedPhotobookData.status}
                  tags={generatedPhotobookData.tags}
                  onView={(id) => {
                    // Open the flipbook viewer inline
                    setShowFlipbook(true)
                  }}
                  onShare={(id) => console.log('Share photobook:', id)}
                  onLike={(id) => console.log('Like photobook:', id)}
                  showActions={true}
                  className="transform hover:scale-105 transition-all duration-300"
                />
              </div>
            </div>

            {/* Flipbook Viewer (appears when View is clicked) */}
            {showFlipbook && photobookResult?.results && (
              <div className="mt-8">
                <Card className="border-0 shadow-xl">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center text-xl">
                        <BookOpen className="w-5 h-5 mr-2 text-blue-500" />
                        Photobook Preview
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowFlipbook(false)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ReactFlipbookViewer 
                      photobookData={{
                        title: generatedPhotobookData.title,
                        subtitle: generatedPhotobookData.subtitle,
                        results: photobookResult.results
                      }}
                      onClose={() => setShowFlipbook(false)}
                    />
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 mt-8">
              <Button
                onClick={() => window.location.href = '/photobook/overview'}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                View All Photobooks
              </Button>
              <Button
                onClick={() => {
                  setDays([])
                  setGeneratedPhotobookData(null)
                  setPhotobookResult(null)
                  setShowFlipbook(false)
                  setError(null)
                }}
                variant="outline"
                className="px-6 py-3"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Another
              </Button>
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

