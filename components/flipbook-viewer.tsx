"use client"

import React, { useEffect, useRef, useState } from 'react'
import { Button } from "@/components/ui/button"
import { X, ZoomIn, ZoomOut, RotateCcw, Download } from "lucide-react"

interface FlipbookViewerProps {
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

declare global {
  interface Window {
    $: any
    jQuery: any
  }
}

export function FlipbookViewer({ photobookData, frontCover, backCover, onClose }: FlipbookViewerProps) {
  const flipbookRef = useRef<HTMLDivElement>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [useFallback, setUseFallback] = useState(false)

  useEffect(() => {
    let jqueryScript: HTMLScriptElement | null = null
    let turnScript: HTMLScriptElement | null = null

    // Load jQuery and Turn.js dynamically
    const loadScripts = async () => {
      try {
        console.log('Starting script loading...')
        
        // Check if jQuery is already loaded
        if (window.$ && window.jQuery) {
          console.log('jQuery already loaded')
          loadTurnJS()
          return
        }

        // Try loading from local files first, then fallback to CDN
        await loadJQuery()
      } catch (error) {
        console.error('Error in loadScripts:', error)
        setIsInitialized(true)
      }
    }

    const loadJQuery = async () => {
      return new Promise<void>((resolve, reject) => {
        jqueryScript = document.createElement('script')
        jqueryScript.src = '/Flipbook/jquery.js'
        jqueryScript.async = false
        jqueryScript.defer = false
        
        const timeout = setTimeout(() => {
          console.log('jQuery loading timeout, trying CDN fallback...')
          loadJQueryCDN().then(resolve).catch(reject)
        }, 5000)
        
        jqueryScript.onload = () => {
          clearTimeout(timeout)
          console.log('jQuery loaded successfully from local file')
          resolve()
          loadTurnJS()
        }
        
        jqueryScript.onerror = (error) => {
          clearTimeout(timeout)
          console.error('Failed to load local jQuery:', error)
          console.log('Trying jQuery CDN fallback...')
          loadJQueryCDN().then(resolve).catch(reject)
        }
        
        document.head.appendChild(jqueryScript)
      })
    }

    const loadJQueryCDN = async () => {
      return new Promise<void>((resolve, reject) => {
        // Remove failed script
        if (jqueryScript && jqueryScript.parentNode) {
          jqueryScript.parentNode.removeChild(jqueryScript)
        }
        
        jqueryScript = document.createElement('script')
        jqueryScript.src = 'https://code.jquery.com/jquery-3.6.0.min.js'
        jqueryScript.crossOrigin = 'anonymous'
        jqueryScript.async = false
        
        jqueryScript.onload = () => {
          console.log('jQuery loaded successfully from CDN')
          resolve()
          loadTurnJS()
        }
        
        jqueryScript.onerror = (error) => {
          console.error('Failed to load jQuery from CDN:', error)
          reject(error)
          setIsInitialized(true)
        }
        
        document.head.appendChild(jqueryScript)
      })
    }

    const loadTurnJS = () => {
      try {
        turnScript = document.createElement('script')
        turnScript.src = '/Flipbook/turn.js'
        turnScript.async = false
        turnScript.defer = false
        
        const timeout = setTimeout(() => {
          console.log('Turn.js loading timeout')
          setIsInitialized(true)
        }, 5000)
        
        turnScript.onload = () => {
          clearTimeout(timeout)
          console.log('Turn.js loaded successfully')
          setTimeout(() => {
            console.log('Initializing flipbook...')
            initializeFlipbook()
          }, 200)
        }
        
        turnScript.onerror = (error) => {
          clearTimeout(timeout)
          console.error('Failed to load Turn.js:', error)
          setIsInitialized(true)
        }
        
        document.head.appendChild(turnScript)
      } catch (error) {
        console.error('Error loading Turn.js:', error)
        setIsInitialized(true)
      }
    }

    const initializeFlipbook = () => {
      console.log('initializeFlipbook called')
      console.log('flipbookRef.current:', !!flipbookRef.current)
      console.log('window.$:', !!window.$)
      console.log('window.$.fn:', !!(window.$ && window.$.fn))
      console.log('window.$.fn.turn:', !!(window.$ && window.$.fn && window.$.fn.turn))

      if (!flipbookRef.current || !window.$ || !window.$.fn || !window.$.fn.turn) {
        console.error('Turn.js initialization failed:', {
          flipbookRef: !!flipbookRef.current,
          jQuery: !!window.$,
          jQueryFn: !!(window.$ && window.$.fn),
          turnFn: !!(window.$ && window.$.fn && window.$.fn.turn)
        })
        setUseFallback(true)
        setIsInitialized(true)
        return
      }

      const $ = window.$

      try {
        // Clear any existing flipbook - check if already initialized
        if ($(flipbookRef.current).data('turn')) {
          console.log('Destroying existing flipbook')
          $(flipbookRef.current).turn('destroy')
        }

        // Ensure pages are rendered before initializing
        const childCount = flipbookRef.current.children.length
        console.log('Flipbook child elements before init:', childCount)
        setTotalPages(childCount)

  console.log('Initializing flipbook with', childCount, 'pages')

        // Initialize Turn.js with basic settings (align with demo usage)
        $(flipbookRef.current).turn({
          width: 800,
          height: 600,
          autoCenter: true,
          duration: 1000,
          when: {
            turned: function(event: any, page: number) {
              console.log('Page turned to:', page)
              setCurrentPage(page)
            }
          }
        })

        console.log('Flipbook initialized successfully')
        setUseFallback(false)
        setIsInitialized(true)
      } catch (error) {
        console.error('Error initializing flipbook:', error)
        setUseFallback(true)
        setIsInitialized(true)
      }
    }

    loadScripts()

    return () => {
      // Cleanup
      if (flipbookRef.current && window.$ && window.$.fn && window.$.fn.turn) {
        try {
          if (window.$(flipbookRef.current).data('turn')) {
            window.$(flipbookRef.current).turn('destroy')
          }
        } catch (error) {
          console.error('Error destroying flipbook:', error)
        }
      }
      
      // Remove scripts if we added them
      if (jqueryScript && jqueryScript.parentNode) {
        jqueryScript.parentNode.removeChild(jqueryScript)
      }
      if (turnScript && turnScript.parentNode) {
        turnScript.parentNode.removeChild(turnScript)
      }
    }
  }, [photobookData])

  const nextPage = () => {
    if (flipbookRef.current && window.$ && window.$.fn.turn) {
      try {
        if (window.$(flipbookRef.current).data('turn')) {
          window.$(flipbookRef.current).turn('next')
        }
      } catch (error) {
        console.error('Error turning to next page:', error)
      }
    }
  }

  const prevPage = () => {
    if (flipbookRef.current && window.$ && window.$.fn.turn) {
      try {
        if (window.$(flipbookRef.current).data('turn')) {
          window.$(flipbookRef.current).turn('previous')
        }
      } catch (error) {
        console.error('Error turning to previous page:', error)
      }
    }
  }

  const goToPage = (page: number) => {
    if (flipbookRef.current && window.$ && window.$.fn.turn) {
      try {
        if (window.$(flipbookRef.current).data('turn')) {
          window.$(flipbookRef.current).turn('page', page)
        }
      } catch (error) {
        console.error('Error going to page:', error)
      }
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

  // Generate pages from photobook data (ensure even number of pages like demo)
  const generatePages = () => {
    const pages: React.ReactNode[] = []
    const allImages = Object.values(photobookData.results).flat()

    // Front cover
    pages.push(
      <div key="front-cover" className="hard front-cover">
        <div className="cover-content">
          {frontCover ? (
            <img src={frontCover} alt="Front Cover" className="cover-image" />
          ) : (
            <>
              <h1 className="cover-title">{photobookData.title}</h1>
              <p className="cover-subtitle">{photobookData.subtitle}</p>
            </>
          )}
        </div>
      </div>
    )

    // Blank hard page to pair with cover (like the demo)
    pages.push(
      <div key="front-hard-blank" className="hard"></div>
    )

    // Title page
    pages.push(
      <div key="title-page" className="page title-page">
        <div className="title-content">
          <h2>{photobookData.title}</h2>
          <p>{photobookData.subtitle}</p>
          <small>AI Generated Photo Journey</small>
        </div>
      </div>
    )

  // Add all images as pages
    allImages.forEach((imageUrl, index) => {
      const dayKey = Object.keys(photobookData.results).find(key =>
        photobookData.results[key].includes(imageUrl)
      )
      
      pages.push(
        <div key={`page-${index}`} className="page photo-page">
          <div className="photo-container">
            <img 
              src={imageUrl} 
              alt={`Page ${index + 1}`}
              className="page-image"
              onError={(e) => {
                e.currentTarget.src = '/placeholder.jpg'
              }}
            />
            {dayKey && (
              <div className="photo-caption">
                Day {dayKey.replace('day', '')}
              </div>
            )}
          </div>
        </div>
      )
    })

    // First outro hard page (blank)
    pages.push(
      <div key="back-hard-blank" className="hard"></div>
    )

    // Back cover
    pages.push(
      <div key="back-cover" className="hard back-cover">
        <div className="cover-content">
          {backCover ? (
            <img src={backCover} alt="Back Cover" className="cover-image" />
          ) : (
            <>
              <h3>Thank You</h3>
              <p>For joining our journey</p>
              <small>~ AI Photo Journal</small>
            </>
          )}
        </div>
      </div>
    )

    // Ensure even number of pages (Turn.js works best with even pages)
    if (pages.length % 2 !== 0) {
      pages.splice(pages.length - 1, 0, (
        <div key="filler-page" className="page">
          {/* filler page to keep even count */}
        </div>
      ))
    }

    return pages
  }

  // Fallback simple gallery when Turn.js doesn't work
  const renderFallbackGallery = () => {
    const allImages = Object.values(photobookData.results).flat()
    
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {allImages.map((imageUrl, index) => (
              <div key={index} className="relative group">
                <img
                  src={imageUrl}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-64 object-cover rounded-lg shadow-lg"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.jpg'
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
      {/* Header Controls */}
      <div className="flex-shrink-0 flex justify-between items-center px-6 py-4 bg-black/50">
        <div className="flex items-center space-x-4">
          <span className="text-white font-medium">
            Page {currentPage} of {totalPages}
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

      {/* Flipbook Container - Centered */}
      <div className="flex-1 flex items-center justify-center p-4">
        {/* Always render flipbook container so Turn.js can initialize */}
        <div 
          className="flipbook-container relative"
          style={{ 
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.3s ease',
            display: useFallback ? 'none' : 'block'
          }}
        >
          <div 
            ref={flipbookRef}
            className="flipbook shadow-2xl"
            style={{
              width: '800px',
              height: '600px',
              position: 'relative'
            }}
          >
            {generatePages()}
          </div>
        </div>

        {/* Fallback gallery if Turn.js failed */}
        {useFallback && renderFallbackGallery()}
      </div>

      {/* Navigation Controls */}
      <div className="flex-shrink-0 flex items-center justify-center pb-6">
        <div className="flex items-center space-x-4 bg-black/50 rounded-full px-6 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevPage}
            disabled={currentPage <= 1}
            className="text-white hover:bg-white/20 disabled:opacity-50"
          >
            Previous
          </Button>
          
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
              const pageNum = i + 1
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
            {totalPages > 10 && <span className="text-white text-sm">...</span>}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={nextPage}
            disabled={currentPage >= totalPages}
            className="text-white hover:bg-white/20 disabled:opacity-50"
          >
            Next
          </Button>
        </div>
      </div>

      {/* Loading overlay */}
      {!isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading flipbook...</p>
          </div>
        </div>
      )}

      {/* Flipbook Styles */}
      <style jsx>{`
        .flipbook {
          box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
        }

        .hard {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
          color: white !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          text-align: center !important;
          border: none !important;
        }

        .front-cover, .back-cover {
          position: relative;
          overflow: hidden;
        }

        .cover-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          position: absolute;
          top: 0;
          left: 0;
        }

        .cover-content {
          position: relative;
          z-index: 1;
          text-align: center;
          padding: 2rem;
        }

        .cover-title {
          font-size: 2rem;
          font-weight: bold;
          margin-bottom: 1rem;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7);
        }

        .cover-subtitle {
          font-size: 1.2rem;
          opacity: 0.9;
          font-style: italic;
          text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
        }

        .page {
          background: white !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          border: 1px solid rgba(0, 0, 0, 0.1) !important;
          overflow: hidden !important;
        }

        .title-page {
          text-align: center;
          padding: 2rem;
        }

        .title-content h2 {
          font-size: 2rem;
          color: #333;
          margin-bottom: 1rem;
        }

        .title-content p {
          font-size: 1.2rem;
          color: #666;
          margin-bottom: 2rem;
        }

        .title-content small {
          color: #999;
          font-style: italic;
        }

        .photo-container {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .page-image {
          max-width: 90%;
          max-height: 90%;
          object-fit: contain;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .photo-caption {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0, 0, 0, 0.7);
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.9rem;
        }

        /* Turn.js styling */
        .flipbook .turn-page {
          background-color: white;
        }

        .flipbook .even {
          background: linear-gradient(to right, #f8f9fa 0%, #ffffff 5%);
        }

        .flipbook .odd {
          background: linear-gradient(to left, #f8f9fa 0%, #ffffff 5%);
        }
      `}</style>
    </div>
  )
}
