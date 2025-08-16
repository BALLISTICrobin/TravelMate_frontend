"use client"

import React, { useRef, useState, useCallback } from 'react'
import HTMLFlipBook from "react-pageflip"
import { Button } from "@/components/ui/button"
import { X, ZoomIn, ZoomOut, RotateCcw, Download, ChevronLeft, ChevronRight } from "lucide-react"

interface ReactFlipbookViewerProps {
  photobookData: {
    title: string
    subtitle: string
    results: {
      [key: string]: string[]
    }
  }
  frontCover?: string
  backCover?: string
  onClose: () => void
}

const PageWrapper = React.forwardRef<HTMLDivElement, { children: React.ReactNode; className?: string }>(
  ({ children, className = "" }, ref) => (
    <div ref={ref} className={`page ${className}`}>
      {children}
    </div>
  )
)

PageWrapper.displayName = "PageWrapper"

export function ReactFlipbookViewer({ photobookData, frontCover, backCover, onClose }: ReactFlipbookViewerProps) {
  const flipBookRef = useRef<any>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [dimensions, setDimensions] = useState({ width: 400, height: 550 })

  // Handle responsive dimensions
  React.useEffect(() => {
    const updateDimensions = () => {
      const isMobile = window.innerWidth < 768
      setDimensions({
        width: isMobile ? 280 : 400,
        height: isMobile ? 380 : 550
      })
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  // Generate all pages including covers from response
  const generatePages = useCallback(() => {
    const pages: React.ReactNode[] = []

    // Prefer explicit props, else pick from results keys
    const providedFront = frontCover || (photobookData.results["Front Cover"]?.[0] ?? undefined)
    const providedBack = backCover || (photobookData.results["Back Cover"]?.[0] ?? undefined)

    // Build ordered list of day images, excluding cover keys
    const allKeys = Object.keys(photobookData.results)
    const dayKeys = allKeys
      .filter(k => k.toLowerCase().startsWith('day'))
      .sort((a, b) => {
        const na = Number(a.replace(/\D/g, '')) || 0
        const nb = Number(b.replace(/\D/g, '')) || 0
        return na - nb
      })

    // If no explicit day keys, fall back to all keys excluding covers
    const contentKeys = dayKeys.length > 0
      ? dayKeys
      : allKeys.filter(k => k !== 'Front Cover' && k !== 'Back Cover')

    const allImages = contentKeys.flatMap(k => photobookData.results[k] || [])

    // Front cover page (single)
    if (providedFront) {
      pages.push(
        <PageWrapper key="front-cover" className="photo-page">
          <div className="full-image-container">
            <img
              src={providedFront}
              alt="Front Cover"
              className="full-page-image"
              onError={(e) => { e.currentTarget.src = '/placeholder.jpg' }}
            />
          </div>
        </PageWrapper>
      )
    }

    // Photo pages - group images in pairs for side-by-side display like Pokemon book
    for (let i = 0; i < allImages.length; i += 2) {
      const leftImage = allImages[i]
      const rightImage = allImages[i + 1]
      
      if (rightImage) {
        // Two images side by side on one spread
        pages.push(
          <PageWrapper key={`photo-left-${i}`} className="photo-page">
            <div className="full-image-container">
              <img 
                src={leftImage} 
                alt={`Photo ${i + 1}`}
                className="full-page-image"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.jpg'
                }}
              />
            </div>
          </PageWrapper>
        )
        
        pages.push(
          <PageWrapper key={`photo-right-${i}`} className="photo-page">
            <div className="full-image-container">
              <img 
                src={rightImage} 
                alt={`Photo ${i + 2}`}
                className="full-page-image"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.jpg'
                }}
              />
            </div>
          </PageWrapper>
        )
      } else {
        // Single image on one page
        pages.push(
          <PageWrapper key={`photo-single-${i}`} className="photo-page">
            <div className="full-image-container">
              <img 
                src={leftImage} 
                alt={`Photo ${i + 1}`}
                className="full-page-image"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.jpg'
                }}
              />
            </div>
          </PageWrapper>
        )
      }
    }

    // Back cover page (single)
    if (providedBack) {
      pages.push(
        <PageWrapper key="back-cover" className="photo-page">
          <div className="full-image-container">
            <img
              src={providedBack}
              alt="Back Cover"
              className="full-page-image"
              onError={(e) => { e.currentTarget.src = '/placeholder.jpg' }}
            />
          </div>
        </PageWrapper>
      )
    }

    return pages
  }, [photobookData])

  const pages = generatePages()

  React.useEffect(() => {
    setTotalPages(pages.length)
  }, [pages.length])

  const nextPage = () => {
    if (flipBookRef.current) {
      flipBookRef.current.pageFlip().flipNext()
    }
  }

  const prevPage = () => {
    if (flipBookRef.current) {
      flipBookRef.current.pageFlip().flipPrev()
    }
  }

  const goToPage = (page: number) => {
    if (flipBookRef.current) {
      flipBookRef.current.pageFlip().flip(page)
    }
  }

  const zoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 2))
  }

  const zoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 0.5))
  }

  const resetZoom = () => {
    setZoom(1)
  }

  const onFlip = (e: any) => {
    setCurrentPage(e.data)
  }

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
      {/* Header Controls */}
      <div className="flex-shrink-0 flex justify-between items-center px-6 py-4 bg-black/50 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <span className="text-white font-medium">
            Page {currentPage + 1} of {totalPages}
          </span>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={zoomOut}
              className="text-white hover:bg-white/20"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetZoom}
              className="text-white hover:bg-white/20"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={zoomIn}
              className="text-white hover:bg-white/20"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20"
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Flipbook Container */}
      <div className="flex-1 flex items-center justify-center p-2 md:p-4 overflow-hidden">
        <div 
          className="flipbook-container"
          style={{ 
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.3s ease'
          }}
        >
          <HTMLFlipBook
            ref={flipBookRef}
            width={dimensions.width}
            height={dimensions.height}
            maxShadowOpacity={0.5}
            drawShadow={true}
            showCover={true}
            size="stretch"
            minWidth={280}
            minHeight={380}
            maxWidth={600}
            maxHeight={800}
            className="flipbook"
            style={{
              boxShadow: '0 0 30px rgba(0, 0, 0, 0.8)'
            }}
            onFlip={onFlip}
            usePortrait={false}
            startPage={0}
            flippingTime={800}
            useMouseEvents={true}
            swipeDistance={30}
            clickEventForward={true}
            disableFlipByClick={false}
            startZIndex={0}
            autoSize={true}
            mobileScrollSupport={true}
            showPageCorners={true}
          >
            {pages}
          </HTMLFlipBook>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex-shrink-0 flex items-center justify-center pb-6">
        <div className="flex items-center space-x-4 bg-black/50 backdrop-blur-sm rounded-full px-6 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevPage}
            disabled={currentPage <= 0}
            className="text-white hover:bg-white/20 disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>
          
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(totalPages, 8) }, (_, i) => {
              const pageNum = i
              return (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    currentPage === pageNum ? 'bg-white' : 'bg-white/30 hover:bg-white/50'
                  }`}
                />
              )
            })}
            {totalPages > 8 && <span className="text-white text-sm px-2">...</span>}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={nextPage}
            disabled={currentPage >= totalPages - 1}
            className="text-white hover:bg-white/20 disabled:opacity-50"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .page {
          background: white !important;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
          border-radius: 0;
          box-shadow: none;
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
        }

        .photo-page {
          background: white !important;
          padding: 0 !important;
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          border: none !important;
        }

        .full-image-container {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          box-sizing: border-box;
        }

        .full-page-image {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: transform 0.3s ease;
        }

        .full-page-image:hover {
          transform: scale(1.02);
        }

        .flipbook-container {
          filter: drop-shadow(0 10px 25px rgba(0, 0, 0, 0.3));
          max-width: 100vw;
          max-height: 100vh;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .full-image-container {
            padding: 8px;
          }
          
          .flipbook-container {
            transform: scale(0.8) !important;
          }
        }

        @media (max-width: 480px) {
          .full-image-container {
            padding: 6px;
          }
          
          .flipbook-container {
            transform: scale(0.7) !important;
          }
        }
      `}</style>
    </div>
  )
}
