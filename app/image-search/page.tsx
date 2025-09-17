"use client"

import { useState, useRef, useEffect } from "react"
import { 
  SearchBar, 
  ImageSphere, 
  UploadModal, 
  FloatingImageView 
} from "@/components/image-search"
// Removed ProtectedRoute for development
// import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { fetchUserImages, searchImagesByText, searchImagesByImage, searchImagesMixed, UserImage } from "@/lib/image-service"
import { uploadImagesAndSendToBackend, uploadToImgBB } from "@/lib/image-upload"
import { useToast } from "@/hooks/use-toast"

interface ImageData {
  id: string
  url: string
  title: string
  description: string
  tags: string[]
  score?: number
}

// Convert UserImage to ImageData format
const convertUserImageToImageData = (userImage: UserImage): ImageData => ({
  id: userImage.id,
  url: userImage.url,
  title: userImage.title,
  description: userImage.description,
  tags: userImage.title.toLowerCase().split(' ').filter(word => word.length > 2), // Simple tag extraction
  score: userImage.score
})

function ImageSearchPageContent() {
  const { user } = useGoogleAuth()
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [userImages, setUserImages] = useState<ImageData[]>([])
  const [searchResults, setSearchResults] = useState<ImageData[]>([])
  const [highlightedImages, setHighlightedImages] = useState<string[]>([])
  const [selectedImage, setSelectedImage] = useState<ImageData | null>(null)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false) // Track if user has performed a search
  const [currentSearchImageUrl, setCurrentSearchImageUrl] = useState<string>("")
  const [showAllResults, setShowAllResults] = useState(false)
  const searchBarRef = useRef(null)

  // Load user images on component mount
  useEffect(() => {
    const loadUserImages = async () => {
      // Only proceed if user is authenticated
      if (!user?.id && !user?.google_id) {
        setIsLoading(false)
        toast({
          title: "Authentication Required",
          description: "Please sign in to view your images",
          variant: "destructive"
        })
        return
      }

      // Use authenticated user ID - prefer database ID over Google ID
      const userId = user?.id || user?.google_id
      
      if (!userId) {
        throw new Error("User ID not available")
      }

      try {
        setIsLoading(true)
        const fetchedImages = await fetchUserImages(userId)
        const convertedImages = fetchedImages.map(convertUserImageToImageData)
        setUserImages(convertedImages)
        // Don't set search results initially - only show after search
        if (!hasSearched) {
          setSearchResults([]) // Start with empty results until user searches
        }
      } catch (error) {
        console.error('Failed to load user images:', error)
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load your images",
          variant: "destructive"
        })
        // Show empty state if no images or error
        setUserImages([])
        setSearchResults([])
      } finally {
        setIsLoading(false)
      }
    }

    loadUserImages()
  }, [user, toast])

  const handleSearch = async (query: string, type: "text" | "image" | "mixed" = "text") => {
    setSearchQuery(query)
    
    // If no query and no current search image, reset to show all images
    if (!query.trim() && !currentSearchImageUrl && type === "text") {
      setSearchResults(userImages)
      setHighlightedImages([])
      setHasSearched(false)
      setShowAllResults(false)
      return
    }

    // Check authentication before search
    if (!user?.id && !user?.google_id) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to search images",
        variant: "destructive"
      })
      return
    }

    // Use authenticated user ID - prefer database ID over Google ID
    const searchUserId = user?.id || user?.google_id
    
    if (!searchUserId) {
      toast({
        title: "Authentication Error",
        description: "User ID not available. Please sign in again.",
        variant: "destructive"
      })
      return
    }

    try {
      setIsSearching(true)
      setHasSearched(true)
      setShowAllResults(false)
      
      let searchResult;
      
      if (type === "text" && query.trim()) {
        // Text-only search
        searchResult = await searchImagesByText(searchUserId, query, 50)
      } else if (type === "image" && currentSearchImageUrl) {
        // Image-only search
        searchResult = await searchImagesByImage(searchUserId, currentSearchImageUrl, 50)
      } else if (type === "mixed" && query.trim() && currentSearchImageUrl) {
        // Mixed search (text + image)
        searchResult = await searchImagesMixed(searchUserId, query, currentSearchImageUrl, 0.6, 0.4, 50)
      } else {
        throw new Error("Invalid search parameters")
      }
      
      const convertedResults = searchResult.images.map(convertUserImageToImageData)
      setSearchResults(convertedResults)
      setHighlightedImages(convertedResults.map(img => img.id))
      
      let searchTypeDesc = type === "text" ? "text" : type === "image" ? "image" : "mixed"
      toast({
        title: "Search Complete",
        description: `Found ${searchResult.totalResults} matching images using ${searchTypeDesc} search`
      })
      
    } catch (error) {
      console.error('Search failed:', error)
      toast({
        title: "Search Failed",
        description: error instanceof Error ? error.message : "Failed to search images",
        variant: "destructive"
      })
      
      // Fallback to local search for text queries
      if (type === "text" && query.trim()) {
        const localResults = userImages.filter(image => 
          image.title.toLowerCase().includes(query.toLowerCase()) ||
          image.description.toLowerCase().includes(query.toLowerCase()) ||
          image.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        )
        setSearchResults(localResults)
        setHighlightedImages(localResults.map(img => img.id))
      }
    } finally {
      setIsSearching(false)
    }
  }

  const handleImageSelect = (image: ImageData) => {
    setSelectedImage(image)
  }

  const handleSearchImageUpload = async (file: File) => {
    // Upload image to ImgBB to get URL for search
    try {
      setIsSearching(true)
      toast({
        title: "Uploading Image",
        description: "Preparing image for search...",
      })
      
      // Upload to ImgBB to get a permanent URL for backend search
      const uploadResult = await uploadToImgBB(file)
      
      if (!uploadResult.success || !uploadResult.url) {
        throw new Error(uploadResult.error || "Failed to upload image")
      }
      
      setCurrentSearchImageUrl(uploadResult.url)
      
      console.log("Search image uploaded to ImgBB:", uploadResult.url)
      toast({
        title: "Image Ready",
        description: "Image uploaded and ready for search",
      })
    } catch (error) {
      console.error("Failed to upload search image:", error)
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload image for search",
        variant: "destructive"
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleImageUpload = async (files: FileList, title: string, description: string) => {
    // Check authentication before upload
    if (!user?.id && !user?.google_id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to upload images",
        variant: "destructive"
      })
      return
    }

    // Use authenticated user ID - prefer database ID over Google ID
    const userId = user?.id || user?.google_id
    
    if (!userId) {
      toast({
        title: "Authentication Error",
        description: "User ID not available. Please sign in again.",
        variant: "destructive"
      })
      return
    }

    try {
      setIsUploading(true)
      setIsUploadModalOpen(false)
      
      // Clear any existing search state when uploading
      setSearchQuery("")
      setHighlightedImages([])
      setHasSearched(false)
      
      // Use authenticated user ID - prefer database ID over Google ID
      const uploadUserId = user?.id || user?.google_id
      
      if (!uploadUserId) {
        throw new Error("User ID not available")
      }
      
      const fileArray = Array.from(files)
      
      toast({
        title: "Uploading Images",
        description: `Uploading ${fileArray.length} image(s)...`
      })

      const result = await uploadImagesAndSendToBackend(
        fileArray, 
        uploadUserId, 
        title,
        description
      )

      if (result.success && result.uploadedImages) {
        // Add uploaded images to the current collection
        const newImages = result.uploadedImages.map(convertUserImageToImageData)
        setUserImages(prev => [...newImages, ...prev])
        setSearchResults(prev => [...newImages, ...prev])
        
        toast({
          title: "Upload Successful",
          description: `Successfully uploaded ${result.uploadedImages.length} image(s)`
        })
      } else {
        throw new Error(result.errors?.join(', ') || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload failed:', error)
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload images",
        variant: "destructive"
      })
    } finally {
      setIsUploading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-6"></div>
          <p className="text-gray-700 text-lg font-medium">Loading your images...</p>
          <p className="text-gray-500 text-sm mt-2">Setting up your 3D image sphere</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Full Background ImageSphere */}
      <div className="fixed inset-0 w-full h-full">
        <ImageSphere 
          images={hasSearched ? searchResults : userImages}
          highlightedImages={highlightedImages}
          onImageSelect={handleImageSelect}
        />
      </div>

      {/* Floating UI Elements */}
      <div className="relative z-10">
        {/* Header */}
        <div className="pt-8 pb-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center mb-8">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent mb-4 leading-tight drop-shadow-lg">
              Image Search
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full mb-6"></div>
            <p className="text-lg md:text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
              Search through your image collection using natural language
            </p>
            {userImages.length === 0 && !isLoading && (
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                <p className="text-yellow-800">
                  {user?.id || user?.google_id ? 
                    "No images found. Upload some images to get started!" :
                    "Please sign in to access your images and start searching."
                  }
                </p>
              </div>
            )}
            {userImages.length > 0 && !hasSearched && !isLoading && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-blue-800">
                  You have {userImages.length} images in your collection. Start typing to search through them!
                </p>
              </div>
            )}
          </div>

          {/* Search Bar - Floating */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50 p-2">
              <SearchBar 
                ref={searchBarRef}
                onSearch={handleSearch}
                onImageUpload={handleSearchImageUpload}
                disabled={isSearching}
              />
              {isSearching && (
                <div className="flex items-center justify-center py-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2"></div>
                  <span className="text-sm text-gray-600">Searching...</span>
                </div>
              )}
            </div>
          </div>

          {/* Upload Button */}
          <div className="flex justify-center mb-6">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              disabled={isUploading}
              className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 text-white shadow-xl hover:shadow-2xl transition-all duration-300 px-8 py-4 text-lg font-semibold rounded-2xl flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload Photos
                </>
              )}
            </button>
          </div>

          {/* Search Results Panel - Wide format below upload button */}
          {hasSearched && (searchQuery || currentSearchImageUrl) && searchResults.length > 0 && !isUploading && (
            <div className="max-w-6xl mx-auto mb-8">
              <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
                {/* Results Header */}
                <div className="p-6 border-b border-gray-200/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800 text-lg">
                      Found <span className="text-blue-600">{searchResults.length}</span> results 
                      {searchQuery ? (
                        <>for "<span className="text-purple-600">{searchQuery}</span>"</>
                      ) : currentSearchImageUrl ? (
                        <>for <span className="text-purple-600">uploaded image</span></>
                      ) : (
                        ""
                      )}
                    </h3>
                    <button
                      onClick={() => {
                        setSearchQuery("")
                        setSearchResults(userImages)
                        setHighlightedImages([])
                        setHasSearched(false)
                        setShowAllResults(false)
                        setCurrentSearchImageUrl("")
                      }}
                      className="text-sm text-gray-600 hover:text-gray-800 font-medium px-4 py-2 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      Clear Search
                    </button>
                  </div>
                </div>
                
                {/* Results Grid - Wide format */}
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {(showAllResults ? searchResults : searchResults.slice(0, 12)).map((image) => (
                      <div
                        key={image.id}
                        onClick={() => handleImageSelect(image)}
                        className="group cursor-pointer bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200/50 hover:border-blue-300/50"
                      >
                        <div className="aspect-square overflow-hidden">
                          <img
                            src={image.url}
                            alt={image.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-3">
                          <h4 className="text-sm font-medium text-gray-800 truncate mb-1">
                            {image.title}
                          </h4>
                          <p className="text-xs text-gray-500 truncate">
                            {image.description}
                          </p>
                          {image.score && (
                            <p className="text-xs text-blue-600 font-medium mt-1">
                              Score: {(image.score * 100).toFixed(1)}%
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {searchResults.length > 12 && (
                    <div className="mt-6 text-center">
                      <button 
                        onClick={() => setShowAllResults(!showAllResults)}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-6 py-3 rounded-xl transition-colors"
                      >
                        {showAllResults ? `Show less` : `View all ${searchResults.length} results`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Floating Instructions - Bottom Left */}
        <div className="fixed bottom-6 left-6 z-20">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 p-4">
            <p className="text-sm text-gray-700 font-medium">
              🖱️ Drag to rotate • 🖲️ Scroll to zoom • 📸 Click images to view
            </p>
          </div>
        </div>

        {/* Performance Indicator - Top Left */}
        <div className="fixed top-6 left-6 z-20">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-2xl">
            3D Sphere Mode • {userImages.length} images
          </div>
        </div>
      </div>

      {/* Modals */}
      <UploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleImageUpload}
      />

      {selectedImage && (
        <FloatingImageView 
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </div>
  )
}

export default function ImageSearchPage() {
  // Removed ProtectedRoute wrapper for development
  return <ImageSearchPageContent />
}
