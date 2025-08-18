"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Sparkles, Camera, Heart } from "lucide-react"
import PhotobookCard from "@/components/photobook-card"
import { getLocalPhotobooks, PhotobookData } from "@/lib/photobook-api"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"
import { Footer } from "@/components/footer"

// Mock data for demonstration - replace with actual data from your API/state
const mockPhotobooks = [
  {
    id: "pb_001",
    title: "European Adventure 2024",
    subtitle: "7 Days Through Paris, Rome & Barcelona",
    coverImage: "https://i.ibb.co/x8LTGWnY/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
    totalDays: 7,
    totalPhotos: 156,
    createdAt: "2024-08-10",
    status: "ready" as const,
    tags: ["Europe", "Culture", "Adventure"]
  },
  {
    id: "pb_002", 
    title: "Mountain Escape",
    subtitle: "3 Days in the Swiss Alps",
    coverImage: "https://i.ibb.co/Mkts0K1s/fernando-alvarez-rodriguez-M7-Gdd-Pq-Jowg-unsplash.jpg",
    totalDays: 3,
    totalPhotos: 89,
    createdAt: "2024-08-05",
    status: "ready" as const,
    tags: ["Mountains", "Nature", "Hiking"]
  },
  {
    id: "pb_003",
    title: "Beach Paradise",
    subtitle: "5 Days in Maldives",
    coverImage: "https://i.ibb.co/sJdcz9z7/hans-jurgen-mager-Fbdr6g-XJBVY-unsplash.jpg",
    totalDays: 5,
    totalPhotos: 234,
    createdAt: "2024-07-28",
    status: "ready" as const,
    tags: ["Beach", "Tropical", "Relaxation"]
  }
]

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
  const [photobooks, setPhotobooks] = useState<PBItem[]>(mockPhotobooks)
  const [localPhotobooks, setLocalPhotobooks] = useState<PhotobookData[]>([])
  const [showFlipbook, setShowFlipbook] = useState(false)
  const [currentLocalResults, setCurrentLocalResults] = useState<{ [key: string]: string[] } | null>(null)

  useEffect(() => {
    // Merge local photobooks (if any) with mocks; place local first
    try {
      const local = getLocalPhotobooks()
      if (local.length) {
        setLocalPhotobooks(local)
        const mapped = local.map(p => ({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          coverImage: p.coverImage,
          totalDays: p.totalDays,
          totalPhotos: p.totalPhotos,
          createdAt: p.createdAt,
          status: (p.status === 'ready' ? 'ready' : 'ready') as 'ready',
          tags: p.tags || []
        }))
        setPhotobooks([...mapped, ...mockPhotobooks])
      }
    } catch (_) { /* ignore */ }
  }, [])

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

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="group border-0 shadow-lg bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-600 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="p-8 text-center relative z-10">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-4">
                <BookOpen className="w-8 h-8 mx-auto" />
              </div>
              <div className="text-4xl font-bold mb-2 group-hover:scale-110 transition-transform duration-300">{photobooks.length}</div>
              <div className="text-blue-100 text-lg font-medium">Total Photobooks</div>
            </CardContent>
          </Card>
          
          <Card className="group border-0 shadow-lg bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="p-8 text-center relative z-10">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-4">
                <Camera className="w-8 h-8 mx-auto" />
              </div>
              <div className="text-4xl font-bold mb-2 group-hover:scale-110 transition-transform duration-300">
                {photobooks.reduce((sum, pb) => sum + pb.totalPhotos, 0)}
              </div>
              <div className="text-purple-100 text-lg font-medium">Photos Processed</div>
            </CardContent>
          </Card>
          
          <Card className="group border-0 shadow-lg bg-gradient-to-br from-pink-500 via-rose-500 to-orange-500 text-white hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="p-8 text-center relative z-10">
              <div className="bg-white/20 rounded-2xl p-4 w-fit mx-auto mb-4">
                <Heart className="w-8 h-8 mx-auto" />
              </div>
              <div className="text-4xl font-bold mb-2 group-hover:scale-110 transition-transform duration-300">
                {photobooks.reduce((sum, pb) => sum + pb.totalDays, 0)}
              </div>
              <div className="text-pink-100 text-lg font-medium">Days of Memories</div>
            </CardContent>
          </Card>
        </div>

  {/* Photobooks Grid */}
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

        {/* Empty State (show when no photobooks) */}
        {photobooks.length === 0 && (
          <Card className="text-center py-16 border-dashed border-2 border-gray-300 bg-gray-50/50">
            <CardContent>
              <BookOpen className="w-20 h-20 text-gray-400 mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-gray-700 mb-3">No Photobooks Yet</h3>
              <p className="text-gray-500 mb-8 max-w-md mx-auto">
                Start creating beautiful AI-powered photobooks from your travel memories
              </p>
              <Button 
                onClick={handleCreateNew}
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Create Your First Photobook
              </Button>
            </CardContent>
          </Card>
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
      <Footer />
    </div>
  )
}
