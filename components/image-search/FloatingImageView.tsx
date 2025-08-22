"use client"

import { useState, useEffect } from "react"
import { X, Download, Heart, Share2, ZoomIn, ZoomOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface ImageData {
  id: string
  url: string
  title: string
  description: string
  tags: string[]
}

interface FloatingImageViewProps {
  image: ImageData
  onClose: () => void
}

export const FloatingImageView: React.FC<FloatingImageViewProps> = ({
  image,
  onClose,
}) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [isFavorited, setIsFavorited] = useState(false)

  useEffect(() => {
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = image.url
    link.download = image.title || 'image'
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: image.title,
          text: image.description,
          url: image.url,
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(image.url)
      // You could show a toast here
    }
  }

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3))
  }

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5))
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl max-h-[90vh] w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-900 truncate">
              {image.title}
            </h2>
            <p className="text-sm text-gray-500 truncate">
              {image.description}
            </p>
          </div>
          
          <div className="flex items-center space-x-2 ml-4">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsFavorited(!isFavorited)}
              className={isFavorited ? "text-red-500" : "text-gray-400"}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDownload}>
              <Download className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Image Container */}
        <div className="relative overflow-auto max-h-[calc(90vh-200px)] bg-gray-50">
          <div className="flex items-center justify-center min-h-[400px] p-4">
            <div 
              className="relative transition-transform duration-200 ease-out"
              style={{ transform: `scale(${zoom})` }}
            >
              <img
                src={image.url}
                alt={image.title}
                className={`max-w-full max-h-full object-contain rounded-lg shadow-lg transition-opacity duration-300 ${
                  isLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setIsLoaded(true)}
              />
              
              {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-4 right-4 flex space-x-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleZoomOut}
              disabled={zoom <= 0.5}
              className="bg-white/90 backdrop-blur-sm"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <div className="bg-white/90 backdrop-blur-sm rounded-md px-3 py-1 text-sm font-medium">
              {Math.round(zoom * 100)}%
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleZoomIn}
              disabled={zoom >= 3}
              className="bg-white/90 backdrop-blur-sm"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-wrap gap-2">
            {image.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
          
          {image.tags.length === 0 && (
            <p className="text-sm text-gray-500 italic">No tags available</p>
          )}
        </div>
      </div>
    </div>
  )
}
