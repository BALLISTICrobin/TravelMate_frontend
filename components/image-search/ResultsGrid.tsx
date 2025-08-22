"use client"

import { useState } from "react"
import { Download, Eye, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface ImageData {
  id: string
  url: string
  title: string
  description: string
  tags: string[]
}

interface ResultsGridProps {
  images: ImageData[]
  onImageSelect: (image: ImageData) => void
  highlightedImages: string[]
}

export const ResultsGrid: React.FC<ResultsGridProps> = ({
  images,
  onImageSelect,
  highlightedImages,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const handleDownload = (image: ImageData, e: React.MouseEvent) => {
    e.stopPropagation()
    
    // Create a temporary link element
    const link = document.createElement('a')
    link.href = image.url
    link.download = image.title || 'image'
    link.target = '_blank'
    
    // Trigger download
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">📷</div>
        <h3 className="text-lg font-medium text-gray-600 mb-2">No images found</h3>
        <p className="text-gray-500">Try adjusting your search query or upload some images</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {images.map((image) => {
        const isHighlighted = highlightedImages.includes(image.id)
        const isHovered = hoveredId === image.id

        return (
          <Card
            key={image.id}
            className={`group cursor-pointer transition-all duration-300 overflow-hidden ${
              isHighlighted 
                ? 'ring-2 ring-blue-500 shadow-lg transform scale-105' 
                : 'hover:shadow-xl hover:-translate-y-1'
            }`}
            onClick={() => onImageSelect(image)}
            onMouseEnter={() => setHoveredId(image.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <CardContent className="p-0">
              {/* Image Container */}
              <div className="relative aspect-square overflow-hidden bg-gray-100">
                <img
                  src={image.url}
                  alt={image.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                />
                
                {/* Overlay */}
                <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
                  isHovered ? 'opacity-100' : 'opacity-0'
                }`}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30"
                        onClick={(e) => {
                          e.stopPropagation()
                          onImageSelect(image)
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30"
                        onClick={(e) => handleDownload(image, e)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Highlight Indicator */}
                {isHighlighted && (
                  <div className="absolute top-2 right-2">
                    <div className="bg-blue-500 text-white rounded-full p-1">
                      <Heart className="w-4 h-4 fill-current" />
                    </div>
                  </div>
                )}
              </div>

              {/* Image Info */}
              <div className="p-3">
                <h3 className="font-medium text-sm text-gray-900 truncate mb-1">
                  {image.title}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                  {image.description}
                </p>
                
                {/* Tags */}
                {image.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {image.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {image.tags.length > 3 && (
                      <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                        +{image.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
