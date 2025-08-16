"use client"

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Download, Share2, Heart, ZoomIn, X, ChevronLeft, ChevronRight, BookOpen, Play } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import LoadingSpinner from "@/components/ui/loading-spinner"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"

interface PhotobookData {
  id: string
  title: string
  subtitle: string
  coverImage: string
  totalDays: number
  totalPhotos: number
  createdAt: string
  results: {
    [key: string]: string[]
  }
}

// Mock API data - replace with actual API call
const mockPhotobookData: { [key: string]: PhotobookData } = {
  "pb_001": {
    id: "pb_001",
    title: "European Adventure 2024",
    subtitle: "7 Days Through Paris, Rome & Barcelona",
    coverImage: "https://i.ibb.co/x8LTGWnY/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
    totalDays: 7,
    totalPhotos: 156,
    createdAt: "2024-08-10",
    results: {
      "day1": [
        "https://i.ibb.co/nNkZ46vR/day1-description.jpg",
        "https://i.ibb.co/HTXktbMg/day1-cluster-0-collage.jpg",
        "https://i.ibb.co/YTfRgLkn/day1-cluster-1-single.jpg"
      ],
      "day2": [
        "https://i.ibb.co/nMc3QL4M/day2-description.jpg", 
        "https://i.ibb.co/DDQk26cP/day2-cluster-0-collage.jpg",
        "https://i.ibb.co/4nQ59B59/day2-cluster-1-single.jpg"
      ]
    }
  }
}

export default function PhotobookDetails() {
  const params = useParams()
  const router = useRouter()
  const photobookId = params.id as string
  
  const [photobook, setPhotobook] = useState<PhotobookData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [allImages, setAllImages] = useState<string[]>([])
  const [liked, setLiked] = useState(false)
  const [showFlipbook, setShowFlipbook] = useState(false)
  const [frontCover, setFrontCover] = useState<string | null>(null)
  const [backCover, setBackCover] = useState<string | null>(null)

  useEffect(() => {
    const fetchPhotobook = async () => {
      try {
        const response = await fetch(`/api/photobook/${photobookId}`)
        if (response.ok) {
          const data = await response.json()
          setPhotobook(data)
          // Flatten all images for gallery navigation
          const images = Object.entries(data.results)
            .filter(([k]) => k.toLowerCase().startsWith('day'))
            .flatMap(([, arr]) => arr) as string[]
          setAllImages(images)

          // Extract covers from backend response if present
          const fc = data.results?.["Front Cover"]?.[0]
          const bc = data.results?.["Back Cover"]?.[0]
          if (fc) setFrontCover(fc)
          if (bc) setBackCover(bc)
        } else {
          console.error('Failed to fetch photobook')
        }
      } catch (error) {
        console.error('Error fetching photobook:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPhotobook()
  }, [photobookId])

  // No cover generation; covers are now provided by backend

  const handleImageClick = (imageUrl: string) => {
    const index = allImages.indexOf(imageUrl)
    setCurrentImageIndex(index)
    setSelectedImage(imageUrl)
  }

  const navigateImage = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'prev' 
      ? (currentImageIndex - 1 + allImages.length) % allImages.length
      : (currentImageIndex + 1) % allImages.length
    
    setCurrentImageIndex(newIndex)
    setSelectedImage(allImages[newIndex])
  }

  const handleDownload = () => {
    // Implement download functionality
    console.log('Download photobook')
  }

  const handleShare = () => {
    // Implement share functionality
    console.log('Share photobook')
  }

  const handleViewFlipbook = () => {
    setShowFlipbook(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your photobook..." />
      </div>
    )
  }

  if (!photobook) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Photobook Not Found</h2>
          <Button onClick={() => router.push('/photobook/overview')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Overview
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.push('/photobook/overview')}
                className="hover:bg-gray-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{photobook.title}</h1>
                <p className="text-gray-600">{photobook.subtitle}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLiked(!liked)}
                className={liked ? "text-red-500 hover:text-red-600" : "hover:text-red-500"}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Photobook Info */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start space-y-6 md:space-y-0 md:space-x-8">
              <div className="w-full md:w-64 h-80 rounded-lg overflow-hidden shadow-xl">
                <img
                  src={photobook.coverImage}
                  alt={photobook.title}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="flex-1">
                <div className="mb-6">
                  <Badge className="mb-3 bg-green-100 text-green-800 hover:bg-green-100">
                    Ready to View
                  </Badge>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">{photobook.title}</h2>
                  <p className="text-xl text-gray-600 mb-4">{photobook.subtitle}</p>
                </div>
                
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-1">{photobook.totalDays}</div>
                    <div className="text-sm text-gray-600">Days</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-1">{photobook.totalPhotos}</div>
                    <div className="text-sm text-gray-600">Photos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-pink-600 mb-1">{
                      Object.keys(photobook.results).filter(k => k.toLowerCase().startsWith('day')).length
                    }</div>
                    <div className="text-sm text-gray-600">Day Sections</div>
                  </div>
                </div>
                
                <p className="text-gray-600 mb-6">
                  Created on {new Date(photobook.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long', 
                    day: 'numeric'
                  })}
                </p>
                
                <div className="flex flex-wrap gap-3">
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                    onClick={handleViewFlipbook}
                    disabled={false}
                  >
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      View Flipbook
                    </>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={handleDownload}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={handleShare}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Photobook Pages */}
        <div className="space-y-12">
          {Object.entries(photobook.results)
            .filter(([key]) => key.toLowerCase().startsWith('day'))
            .map(([dayKey, images], dayIndex) => (
            <div key={dayKey} className="space-y-6">
              <div className="flex items-center space-x-4">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 px-3 py-1">
                  Day {dayIndex + 1}
                </Badge>
                <h3 className="text-2xl font-semibold text-gray-900">
                  {dayKey.replace('day', 'Day ')}
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {images.map((imageUrl, imageIndex) => (
                  <Card 
                    key={imageIndex}
                    className="group cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
                    onClick={() => handleImageClick(imageUrl)}
                  >
                    <div className="relative">
                      <img
                        src={imageUrl}
                        alt={`${dayKey} - Image ${imageIndex + 1}`}
                        className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = '/placeholder.jpg'
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                        <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          {imageIndex === 0 ? 'Description' : 
                           imageUrl.includes('collage') ? 'Photo Collage' : 'Single Photo'}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {imageIndex + 1} of {images.length}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
        {dayIndex < Object.entries(photobook.results).filter(([key]) => key.toLowerCase().startsWith('day')).length - 1 && (
                <Separator className="my-8" />
              )}
            </div>
      ))}
        </div>
      </div>

      {/* Image Viewer Modal */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-7xl max-h-[90vh] p-0 bg-black/95">
          <DialogTitle className="sr-only">Image Preview</DialogTitle>
          <div className="relative w-full h-full flex items-center justify-center">{/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 z-50 text-white hover:bg-white/20"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-6 h-6" />
            </Button>
            
            {/* Navigation Buttons */}
            {allImages.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-50 text-white hover:bg-white/20"
                  onClick={() => navigateImage('prev')}
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-50 text-white hover:bg-white/20"
                  onClick={() => navigateImage('next')}
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>
              </>
            )}
            
            {/* Image */}
            {selectedImage && (
              <img
                src={selectedImage}
                alt="Full size view"
                className="max-w-full max-h-full object-contain"
              />
            )}
            
            {/* Image Counter */}
            {allImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1} of {allImages.length}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Flipbook Viewer */}
      {showFlipbook && photobook && (
        <ReactFlipbookViewer
          photobookData={{
            title: photobook.title,
            subtitle: photobook.subtitle,
            results: photobook.results
          }}
          frontCover={frontCover ?? undefined}
          backCover={backCover ?? undefined}
          onClose={() => setShowFlipbook(false)}
        />
      )}
    </div>
  )
}
