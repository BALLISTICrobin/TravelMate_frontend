"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Sparkles, Camera, Heart, Loader2, Plus, TrendingUp, Calendar, Image } from "lucide-react"
import PhotobookCard from "@/components/photobook-card"
import { getLocalPhotobooks, PhotobookData, getUserPhotobooks, convertBackendPhotobook, BackendPhotobook, clearLocalPhotobooks } from "@/lib/photobook-api"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"
import { useGoogleAuth } from "@/hooks/use-google-auth"

type PBItem = {
  id: string
  title: string
  subtitle: string
  coverImage: string
  totalDays: number
  totalPhotos: number
  createdAt: string
  status: 'ready' | 'processing' | 'draft'
  tags: string[]
}

export default function PhotobookOverview() {
  const router = useRouter()
  const { user, isSignedIn } = useGoogleAuth()
  const [photobooks, setPhotobooks] = useState<PBItem[]>([])
  const [localPhotobooks, setLocalPhotobooks] = useState<PhotobookData[]>([])
  const [showFlipbook, setShowFlipbook] = useState(false)
  const [currentLocalResults, setCurrentLocalResults] = useState<{ [key: string]: string[] } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({
    totalPhotobooks: 0,
    totalDays: 0,
    totalPhotos: 0,
    latestDate: ''
  })

  useEffect(() => {
    if (user) {
      loadPhotobooks()
    }
  }, [user])

  const loadPhotobooks = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Get user ID from Google Auth
      const userId = user?.google_id || user?.id
      if (!userId) {
        setError('You must be signed in to view your photobooks')
        return
      }
      
      // Fetch photobooks from backend
      const backendPhotobooks = await getUserPhotobooks(userId)
      console.log('Backend photobooks received:', backendPhotobooks)
      
      // Convert backend format to frontend format
      const convertedPhotobooks = backendPhotobooks.map(convertBackendPhotobook)
      
      // For now, only use backend data. Ignore local storage to prevent phantom photobooks
      // TODO: In the future, we can add logic to sync local storage with backend
      const allPhotobooks = convertedPhotobooks
      
      // Convert to PBItem format and set state
      const photobookItems = allPhotobooks.map(pb => ({
        id: pb.id,
        title: pb.title,
        subtitle: pb.subtitle,
        coverImage: pb.coverImage,
        totalDays: pb.totalDays,
        totalPhotos: pb.totalPhotos,
        createdAt: pb.createdAt,
        status: pb.status as 'ready' | 'processing' | 'draft',
        tags: pb.tags || []
      }))
      
      console.log('Final photobook items to display:', photobookItems)
      
      setPhotobooks(photobookItems)
      setLocalPhotobooks(allPhotobooks)
      
      // Calculate statistics
      const totalPhotobooks = photobookItems.length
      const totalDays = photobookItems.reduce((sum, pb) => sum + pb.totalDays, 0)
      const totalPhotos = photobookItems.reduce((sum, pb) => sum + pb.totalPhotos, 0)
      const latestDate = photobookItems.length > 0 
        ? new Date(Math.max(...photobookItems.map(pb => new Date(pb.createdAt).getTime()))).toLocaleDateString()
        : ''
      
      setStats({
        totalPhotobooks,
        totalDays,
        totalPhotos,
        latestDate
      })
      
    } catch (error) {
      console.error('Failed to load photobooks:', error)
      setError('Failed to load photobooks. Please try again.')
      
      // Don't fallback to local photobooks to avoid phantom entries
      // Set empty arrays to ensure clean state
      setPhotobooks([])
      setLocalPhotobooks([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewPhotobook = (photobookId: string) => {
    // If this is a locally saved photobook, open inline viewer
    const local = localPhotobooks.find(pb => pb.id === photobookId)
    if (local) {
      setCurrentLocalResults(local.results)
      setShowFlipbook(true)
      return
    }
    router.push(`/photobook/details/${photobookId}`)
  }

  const handleCreateNew = () => {
    router.push('/photobook')
  }

  const handleClearCache = () => {
    clearLocalPhotobooks()
    loadPhotobooks() // Reload to refresh the display
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl mb-6">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Your Photobooks
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Relive your adventures through beautifully crafted AI-generated photobooks
          </p>
          
          <Button
            onClick={handleCreateNew}
            size="lg"
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Sparkles className="w-5 h-5 mr-3" />
            Create New Photobook
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <div className="text-center mb-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
              {error}
              <div className="flex items-center justify-center space-x-4 mt-4">
                <Button 
                  onClick={loadPhotobooks} 
                  variant="outline" 
                  size="sm"
                >
                  Try Again
                </Button>
                <Button 
                  onClick={handleClearCache} 
                  variant="outline" 
                  size="sm"
                  className="text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  Clear Cache
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="text-center py-16">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading your photobooks...</h3>
            <p className="text-gray-500">Please wait while we fetch your memories</p>
          </div>
        ) : (
          <>
            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              <Card className="group border-0 shadow-lg bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-600 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardContent className="p-6 text-center relative z-10">
                  <div className="bg-white/20 rounded-2xl p-3 w-fit mx-auto mb-3">
                    <BookOpen className="w-6 h-6 mx-auto" />
                  </div>
                  <div className="text-2xl font-bold mb-1 group-hover:scale-110 transition-transform duration-300">{stats.totalPhotobooks}</div>
                  <div className="text-blue-100 text-sm font-medium">Photobooks</div>
                </CardContent>
              </Card>
              
              <Card className="group border-0 shadow-lg bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardContent className="p-6 text-center relative z-10">
                  <div className="bg-white/20 rounded-2xl p-3 w-fit mx-auto mb-3">
                    <Image className="w-6 h-6 mx-auto" />
                  </div>
                  <div className="text-2xl font-bold mb-1 group-hover:scale-110 transition-transform duration-300">{stats.totalPhotos}</div>
                  <div className="text-purple-100 text-sm font-medium">Photos</div>
                </CardContent>
              </Card>
              
              <Card className="group border-0 shadow-lg bg-gradient-to-br from-emerald-500 via-green-600 to-teal-600 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardContent className="p-6 text-center relative z-10">
                  <div className="bg-white/20 rounded-2xl p-3 w-fit mx-auto mb-3">
                    <Calendar className="w-6 h-6 mx-auto" />
                  </div>
                  <div className="text-2xl font-bold mb-1 group-hover:scale-110 transition-transform duration-300">{stats.totalDays}</div>
                  <div className="text-emerald-100 text-sm font-medium">Days</div>
                </CardContent>
              </Card>

              <Card className="group border-0 shadow-lg bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardContent className="p-6 text-center relative z-10">
                  <div className="bg-white/20 rounded-2xl p-3 w-fit mx-auto mb-3">
                    <TrendingUp className="w-6 h-6 mx-auto" />
                  </div>
                  <div className="text-xs font-bold mb-1 group-hover:scale-110 transition-transform duration-300">{stats.latestDate}</div>
                  <div className="text-orange-100 text-sm font-medium">Latest</div>
                </CardContent>
              </Card>
            </div>

            {/* Empty State */}
            {photobooks.length === 0 && !isLoading ? (
              <div className="text-center py-16">
                <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-700 mb-4">No photobooks yet</h3>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                  Start creating your first photobook by uploading your travel photos and let our AI do the magic!
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <Button
                    onClick={handleCreateNew}
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Your First Photobook
                  </Button>
                  <Button
                    onClick={handleClearCache}
                    variant="outline"
                    size="lg"
                    className="text-orange-600 border-orange-200 hover:bg-orange-50"
                  >
                    Clear Cached Data
                  </Button>
                </div>
              </div>
            ) : (
              /* Photobooks Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {photobooks.map((photobook) => (
                  <PhotobookCard
                    key={photobook.id}
                    id={photobook.id}
                    title={photobook.title}
                    subtitle={photobook.subtitle}
                    coverImage={photobook.coverImage}
                    totalDays={photobook.totalDays}
                    totalPhotos={photobook.totalPhotos}
                    createdAt={photobook.createdAt}
                    status={photobook.status}
                    tags={photobook.tags}
                    onView={handleViewPhotobook}
                    onShare={(id) => console.log('Share photobook:', id)}
                    onLike={(id) => console.log('Like photobook:', id)}
                    showActions={true}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Inline viewer for local photobooks */}
        {showFlipbook && currentLocalResults && (
          <ReactFlipbookViewer
            photobookData={{
              title: 'Your Travel Journey',
              subtitle: 'AI Generated Photo Memories',
              results: currentLocalResults
            }}
            onClose={() => { setShowFlipbook(false); setCurrentLocalResults(null) }}
          />
        )}
      </div>
    </div>
  )
}
