"use client"

import React, { useState } from 'react'
import { useTripAI } from '@/hooks/use-tripai'
import { useGoogleAuth } from '@/hooks/use-google-auth'
import { BackendStatusMonitor } from '@/components/backend-status-monitor'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export function IntegrationTestComponent() {
  const { user: googleUser, isSignedIn, signIn, signOut } = useGoogleAuth()
  const {
    user: tripaiUser,
    isAuthenticated,
    sendMessage,
    chatLoading,
    uploadImages,
    searchImages,
    imageLoading,
    generatePhotobook,
    photobookLoading
  } = useTripAI()

  const [chatMessage, setChatMessage] = useState('')
  const [chatResponse, setChatResponse] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any>(null)

  const handleChat = async () => {
    if (!chatMessage.trim()) return
    
    const response = await sendMessage(chatMessage)
    if (response) {
      setChatResponse(response.message)
    }
    setChatMessage('')
  }

  const handleImageUpload = async () => {
    if (!imageUrl.trim()) return
    
    const result = await uploadImages([imageUrl], 'Test Upload', 'Integration test image')
    if (result) {
      alert('Image uploaded successfully!')
    }
    setImageUrl('')
  }

  const handleImageSearch = async () => {
    if (!searchQuery.trim()) return
    
    const results = await searchImages(searchQuery)
    setSearchResults(results)
    setSearchQuery('')
  }

  const handlePhotobookGeneration = async () => {
    const testDays = {
      day1: {
        description: 'First day of our amazing trip',
        imageUrls: ['https://example.com/image1.jpg']
      },
      day2: {
        description: 'Second day exploring the city',
        imageUrls: ['https://example.com/image2.jpg']
      }
    }
    
    const result = await generatePhotobook(testDays)
    if (result) {
      alert('Photobook generated successfully!')
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">
        TripAI Backend Integration Test
      </h1>

      {/* Backend Status */}
      <BackendStatusMonitor />

      {/* Authentication Status */}
      <Card>
        <CardHeader>
          <CardTitle>Authentication Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2">Google Auth</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant={isSignedIn ? "default" : "secondary"}>
                    {isSignedIn ? "Signed In" : "Not Signed In"}
                  </Badge>
                </div>
                {googleUser && (
                  <div className="text-sm space-y-1">
                    <p><strong>Name:</strong> {googleUser.name}</p>
                    <p><strong>Email:</strong> {googleUser.email}</p>
                  </div>
                )}
                <Button
                  onClick={isSignedIn ? signOut : signIn}
                  variant={isSignedIn ? "outline" : "default"}
                  size="sm"
                >
                  {isSignedIn ? "Sign Out" : "Sign In with Google"}
                </Button>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Backend Auth</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant={isAuthenticated ? "default" : "secondary"}>
                    {isAuthenticated ? "Authenticated" : "Not Authenticated"}
                  </Badge>
                </div>
                {tripaiUser && (
                  <div className="text-sm space-y-1">
                    <p><strong>User ID:</strong> {tripaiUser.id || tripaiUser.userId}</p>
                    <p><strong>Token:</strong> {tripaiUser.token ? "Present" : "Missing"}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {isAuthenticated && (
        <>
          <Separator />

          {/* Chat Testing */}
          <Card>
            <CardHeader>
              <CardTitle>Travel Agent Chat Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about travel plans..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                />
                <Button onClick={handleChat} disabled={chatLoading}>
                  {chatLoading ? "Sending..." : "Send"}
                </Button>
              </div>
              {chatResponse && (
                <div className="p-3 bg-muted rounded-lg">
                  <h5 className="font-semibold mb-2">Response:</h5>
                  <p className="text-sm">{chatResponse}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Image Upload Testing */}
          <Card>
            <CardHeader>
              <CardTitle>Image Upload Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter image URL..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <Button onClick={handleImageUpload} disabled={imageLoading}>
                  {imageLoading ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Image Search Testing */}
          <Card>
            <CardHeader>
              <CardTitle>Image Search Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Search for images..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleImageSearch()}
                />
                <Button onClick={handleImageSearch} disabled={imageLoading}>
                  {imageLoading ? "Searching..." : "Search"}
                </Button>
              </div>
              {searchResults && (
                <div className="p-3 bg-muted rounded-lg">
                  <h5 className="font-semibold mb-2">Search Results:</h5>
                  <p className="text-sm">
                    Found {searchResults.totalResults} results in {searchResults.executionTimeMs}ms
                  </p>
                  {searchResults.images?.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground">
                        First result: {searchResults.images[0].title}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Photobook Testing */}
          <Card>
            <CardHeader>
              <CardTitle>Photobook Generation Test</CardTitle>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handlePhotobookGeneration} 
                disabled={photobookLoading}
                className="w-full"
              >
                {photobookLoading ? "Generating..." : "Generate Test Photobook"}
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {!isAuthenticated && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Please sign in with Google to test backend integration features.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
