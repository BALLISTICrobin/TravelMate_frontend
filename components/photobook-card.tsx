import React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Camera, Map, Clock, Heart, Share2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface PhotobookCardProps {
  id: string
  title: string
  subtitle: string
  coverImage: string
  totalDays: number
  totalPhotos: number
  createdAt: string
  status: 'ready' | 'processing' | 'draft'
  tags: string[]
  onView?: (id: string) => void
  onShare?: (id: string) => void
  onLike?: (id: string) => void
  isLiked?: boolean
  showActions?: boolean
  className?: string
}

export function PhotobookCard({
  id,
  title,
  subtitle,
  coverImage,
  totalDays,
  totalPhotos,
  createdAt,
  status,
  tags,
  onView,
  onShare,
  onLike,
  isLiked = false,
  showActions = true,
  className = ""
}: PhotobookCardProps) {
  const router = useRouter()

  const handleView = () => {
    if (onView) {
      onView(id)
    } else {
      router.push(`/photobook/details/${id}`)
    }
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onShare) {
      onShare(id)
    }
  }

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onLike) {
      onLike(id)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready':
        return 'bg-green-500 hover:bg-green-500 text-white'
      case 'processing':
        return 'bg-yellow-500 hover:bg-yellow-500 text-white'
      case 'draft':
        return 'bg-gray-500 hover:bg-gray-500 text-white'
      default:
        return 'bg-gray-500 hover:bg-gray-500 text-white'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ready':
        return 'Ready'
      case 'processing':
        return 'Processing'
      case 'draft':
        return 'Draft'
      default:
        return 'Unknown'
    }
  }

  return (
    <Card 
      className={`group cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden hover:scale-105 ${className}`}
      onClick={handleView}
    >
      {/* Cover Image */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={coverImage}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Status Badge */}
        <Badge 
          className={`absolute top-4 right-4 border-0 ${getStatusColor(status)}`}
        >
          {getStatusText(status)}
        </Badge>
        
        {/* Action Buttons */}
        {showActions && (
          <div className="absolute top-4 left-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className="w-8 h-8 p-0 bg-white/20 hover:bg-white/30 text-white"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current text-red-400' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="w-8 h-8 p-0 bg-white/20 hover:bg-white/30 text-white"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        )}
        
        {/* Title Overlay */}
        <div className="absolute bottom-4 left-4 text-white">
          <h3 className="text-xl font-bold mb-1 line-clamp-1">{title}</h3>
          <p className="text-sm text-gray-200 line-clamp-1">{subtitle}</p>
        </div>
      </div>

      <CardContent className="p-6">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {tags.slice(0, 3).map((tag) => (
            <Badge 
              key={tag} 
              variant="secondary"
              className="bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs"
            >
              {tag}
            </Badge>
          ))}
          {tags.length > 3 && (
            <Badge 
              variant="secondary"
              className="bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs"
            >
              +{tags.length - 3}
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mb-6 text-sm text-gray-600">
          <div className="flex items-center">
            <Map className="w-4 h-4 mr-1" />
            {totalDays} Day{totalDays !== 1 ? 's' : ''}
          </div>
          <div className="flex items-center">
            <Camera className="w-4 h-4 mr-1" />
            {totalPhotos} Photo{totalPhotos !== 1 ? 's' : ''}
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {new Date(createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* View Button */}
        <Button
          onClick={handleView}
          disabled={status === 'processing'}
          className="w-full bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <BookOpen className="w-4 h-4 mr-2" />
          {status === 'processing' ? 'Processing...' : 'View Interactive Flipbook'}
        </Button>
      </CardContent>
    </Card>
  )
}

export default PhotobookCard
