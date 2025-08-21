"use client"

import { useState, useRef } from "react"
import { 
  SearchBar, 
  ImageSphere, 
  ResultsGrid, 
  UploadModal, 
  FloatingImageView 
} from "@/components/image-search"
import { Button } from "@/components/ui/button"
import { Upload, Grid3X3, Globe } from "lucide-react"

interface ImageData {
  id: string
  url: string
  title: string
  description: string
  tags: string[]
}

// Real image URLs from image_links.txt
const IMAGE_URLS = [
  "https://i.ibb.co/995VB147/365033008-1357229568164555-7702425319091174584-n.jpg",
  "https://i.ibb.co/1YTYGH5c/386866352-711806450894940-2970592408518714056-n.jpg",
  "https://i.ibb.co/h1MRTNfr/386866352-711806450894940-2970592408518714056-n.jpg",
  "https://i.ibb.co/tMmx8Bp3/403370974-858965552379683-3154937153075230431-n.jpg",
  "https://i.ibb.co/k62vvwfn/403370974-858965552379683-3154937153075230431-n.jpg",
  "https://i.ibb.co/dw8WKMws/403395949-1059635718515504-1473625226123484633-n.jpg",
  "https://i.ibb.co/Kx5bPY9G/403395949-1059635718515504-1473625226123484633-n.jpg",
  "https://i.ibb.co/WvFqcgzr/405163005-24348630358086187-3929604859865963766-n.jpg",
  "https://i.ibb.co/kgrt7bgV/405163005-24348630358086187-3929604859865963766-n.jpg",
  "https://i.ibb.co/0j5BHQqS/405478469-1394032944562531-3845768032064124488-n.jpg",
  "https://i.ibb.co/PzxjMJyb/aarn-giri-3t-YZj-GSBwbk-unsplash.jpg",
  "https://i.ibb.co/G3pSkyZ9/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
  "https://i.ibb.co/5hW7PPG9/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
  "https://i.ibb.co/nHNFq8m/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
  "https://i.ibb.co/gsR0pyZ/andy-holmes-D6-Tq-Ia-t-WRY-unsplash-jpg.jpg",
  "https://i.ibb.co/zWFHyLMx/andy-holmes-D6-Tq-Ia-t-WRY-unsplash-jpg.jpg",
  "https://i.ibb.co/ynNCpxwN/andy-holmes-D6-Tq-Ia-t-WRY-unsplash-jpg.jpg",
  "https://i.ibb.co/qMLTbWcG/anete-lusina-r-FKBUw-Lg-WQ-unsplash-jpg.jpg",
  "https://i.ibb.co/tMz38X5s/anh-nguyen-kc-A-c3f-3-FE-unsplash.jpg",
  "https://i.ibb.co/GX8NpBG/anh-nguyen-kc-A-c3f-3-FE-unsplash.jpg",
  "https://i.ibb.co/qYBRDQK2/anh-nguyen-kc-A-c3f-3-FE-unsplash.jpg",
  "https://i.ibb.co/jvbK3Lym/anh-nguyen-kc-A-c3f-3-FE-unsplash-jpg.jpg",
  "https://i.ibb.co/DgSh9Mwx/anh-nguyen-kc-A-c3f-3-FE-unsplash-jpg.jpg",
  "https://i.ibb.co/KJs213L/anh-nguyen-kc-A-c3f-3-FE-unsplash-jpg.jpg",
  "https://i.ibb.co/V0dkDNwh/annie-spratt-h-X-hf2l-Pp-UU-unsplash-jpg.jpg",
  "https://i.ibb.co/HLMHZk3T/Beautiful-photo-collage-arrangement-teal-and-green-gradient-background-multiple-travel-photos-artist.jpg",
  "https://i.ibb.co/hFNxTQkR/Beautiful-photo-collage-arrangement-teal-and-green-gradient-background-multiple-travel-photos-artist.jpg",
  "https://i.ibb.co/C58cPYpn/christian-lambert-vm-IWr0-Nnp-CQ-unsplash-jpg.jpg",
  "https://i.ibb.co/Cs7Cn651/damiano-baschiera-h-FXZ5c-Nfk-Ok-unsplash-jpg.jpg",
  "https://i.ibb.co/bRvtF49q/Day-1-cluster-0-collage.jpg",
  "https://i.ibb.co/G35vp3FZ/Day-1-cluster-0-single.jpg",
  "https://i.ibb.co/JwCNVLVh/Day-1-cluster-1-collage.jpg",
  "https://i.ibb.co/C5KWH1hb/Day-1-description.jpg",
  "https://i.ibb.co/dsLMW0J8/Day-1-description.jpg",
  "https://i.ibb.co/BKyLh4Jb/Day-1-description.jpg",
  "https://i.ibb.co/cSH2HZwf/Day-2-cluster-0-single.jpg",
  "https://i.ibb.co/G3dnbGZd/Day-2-cluster-1-single.jpg",
  "https://i.ibb.co/cXh2gjJF/Day-2-description.jpg",
  "https://i.ibb.co/G3CqcSSS/Day-2-description.jpg",
  "https://i.ibb.co/KcPQz41f/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/1f8bGjHT/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/HTXktbMg/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/wh5mbDND/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/rKxNgXGr/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/1t54HGQr/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/6705DZLS/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/sr031mz/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/9dmXpvR/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/B2c2hS2q/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/pB2d0X44/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/35WhtWzp/day1-cluster-0-collage.jpg",
  "https://i.ibb.co/fVSjP2Tk/day1-cluster-0-single.jpg",
  "https://i.ibb.co/Hfrjmd5j/day1-cluster-0-single.jpg",
  "https://i.ibb.co/5XZYHVb4/day1-cluster-0-single.jpg",
  "https://i.ibb.co/Wv5X7BDz/day1-cluster-0-single.jpg",
  "https://i.ibb.co/RGTtqRmw/day1-cluster-0-single.jpg",
  "https://i.ibb.co/fzQL8qzJ/day1-cluster-0-single.jpg",
  "https://i.ibb.co/27qDG3Dp/day1-cluster-0-single.jpg",
  "https://i.ibb.co/cXwtXChf/day1-cluster-0-single.jpg",
  "https://i.ibb.co/pr39YZzQ/day1-cluster-0-single.jpg",
  "https://i.ibb.co/WY691LF/day1-cluster-0-single.jpg",
  "https://i.ibb.co/chPC310Y/day1-cluster-0-single.jpg",
  "https://i.ibb.co/1tVmXQSs/day1-cluster-0-single.jpg",
  "https://i.ibb.co/CKzh0Wm8/day1-cluster-0-single.jpg",
  "https://i.ibb.co/gMwxn0fL/day1-cluster-0-single.jpg",
  "https://i.ibb.co/RkJbF4bQ/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/qLMwhRvW/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/Qj6RwKnB/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/wNw3RLPc/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/XxGGHbV7/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/Xx9qQBR1/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/gFZ6Y7L3/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/5XCHGJQm/day1-cluster-1-collage.jpg",
  "https://i.ibb.co/m5WyHpv0/day1-cluster-1-single.jpg",
  "https://i.ibb.co/93mBXjLj/day1-cluster-1-single.jpg",
  "https://i.ibb.co/DP7CQCdS/day1-cluster-1-single.jpg",
  "https://i.ibb.co/YTfRgLkn/day1-cluster-1-single.jpg",
  "https://i.ibb.co/6cKcqYLj/day1-cluster-1-single.jpg",
  "https://i.ibb.co/MDhp6577/day1-cluster-1-single.jpg"
]


// Generate image data from URLs with diverse tags
const SAMPLE_IMAGES: ImageData[] = IMAGE_URLS.map((url, index) => {
  const filename = url.split('/').pop() || `image-${index + 1}`
  const cleanName = filename.replace(/\.(jpg|jpeg|png|webp)$/i, '').replace(/[-_]/g, ' ')
  
  // Create diverse tags based on image content and patterns
  const getTagsForImage = (name: string, index: number): string[] => {
    const baseTags = ["photography"]
    
    // Categorize by filename patterns and content
    if (name.includes('day1') || name.includes('Day-1')) {
      return [...baseTags, "travel", "journey", "adventure", "day1"]
    } else if (name.includes('day2') || name.includes('Day-2')) {
      return [...baseTags, "travel", "journey", "adventure", "day2"]
    } else if (name.includes('collage')) {
      return [...baseTags, "collage", "memories", "collection", "montage"]
    } else if (name.includes('single')) {
      return [...baseTags, "portrait", "single", "focus", "detailed"]
    } else if (name.includes('cluster')) {
      return [...baseTags, "group", "cluster", "organized", "collection"]
    } else if (name.includes('description')) {
      return [...baseTags, "text", "description", "information", "details"]
    } else if (name.includes('unsplash')) {
      return [...baseTags, "nature", "landscape", "scenic", "outdoor"]
    } else if (name.includes('annie') || name.includes('anh') || name.includes('andy')) {
      return [...baseTags, "people", "portrait", "person", "human"]
    } else if (name.includes('christian') || name.includes('damiano')) {
      return [...baseTags, "architecture", "building", "urban", "city"]
    } else if (name.includes('anete')) {
      return [...baseTags, "food", "cuisine", "meal", "dining"]
    } else if (name.includes('Beautiful') || name.includes('gradient')) {
      return [...baseTags, "art", "design", "creative", "aesthetic"]
    } else if (name.includes('holmes')) {
      return [...baseTags, "nature", "water", "ocean", "blue"]
    } else if (name.includes('giri')) {
      return [...baseTags, "mountain", "peak", "hiking", "adventure"]
    } else if (name.includes('spratt')) {
      return [...baseTags, "indoor", "lifestyle", "cozy", "home"]
    } else if (name.includes('lambert')) {
      return [...baseTags, "night", "evening", "lights", "urban"]
    } else {
      // Distribute remaining images across different categories
      const categories = [
        ["travel", "vacation", "tourism", "explore"],
        ["nature", "landscape", "outdoor", "scenic"],
        ["architecture", "building", "structure", "design"],
        ["people", "portrait", "social", "human"],
        ["food", "culinary", "dining", "taste"],
        ["art", "creative", "artistic", "visual"],
        ["animal", "wildlife", "fauna", "creature"],
        ["sport", "activity", "fitness", "action"],
        ["fashion", "style", "clothing", "trend"],
        ["technology", "device", "modern", "digital"]
      ]
      
      const categoryIndex = index % categories.length
      return [...baseTags, ...categories[categoryIndex]]
    }
  }
  
  return {
    id: `image-${index + 1}`,
    url: url,
    title: cleanName,
    description: `${cleanName} - A beautiful image from the collection`,
    tags: getTagsForImage(cleanName.toLowerCase(), index)
  }
})

export default function ImageSearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<ImageData[]>(SAMPLE_IMAGES)
  const [highlightedImages, setHighlightedImages] = useState<string[]>([])
  const [selectedImage, setSelectedImage] = useState<ImageData | null>(null)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [viewMode, setViewMode] = useState<"sphere" | "grid">("sphere")
  const searchBarRef = useRef(null)

  const handleSearch = (query: string, type: "text" | "image" = "text") => {
    setSearchQuery(query)
    
    if (!query.trim()) {
      setSearchResults(SAMPLE_IMAGES)
      setHighlightedImages([])
      return
    }

    // Simulate search results - in a real app, this would be an API call
    const results = SAMPLE_IMAGES.filter(image => 
      image.title.toLowerCase().includes(query.toLowerCase()) ||
      image.description.toLowerCase().includes(query.toLowerCase()) ||
      image.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    )

    setSearchResults(results)
    setHighlightedImages(results.map(img => img.id))
  }

  const handleImageSelect = (image: ImageData) => {
    setSelectedImage(image)
  }

  const handleImageUpload = (files: FileList) => {
    // Simulate image upload processing
    console.log("Uploading files:", files)
    // In a real app, you would upload to your backend and get image analysis
    setIsUploadModalOpen(false)
    
    // Simulate adding uploaded images to the collection
    const newImages: ImageData[] = Array.from(files).map((file, index) => ({
      id: `uploaded-${Date.now()}-${index}`,
      url: URL.createObjectURL(file),
      title: file.name,
      description: "Uploaded image",
      tags: ["uploaded"]
    }))

    setSearchResults(prev => [...newImages, ...prev])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header Section */}
      <div className="pt-16 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="mb-6">
              <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent mb-6 leading-tight">
                Image Search
              </h1>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full"></div>
            </div>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Search through your image collection using natural language or upload new 
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold"> images to explore</span>
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-5xl mx-auto mb-12">
            <SearchBar 
              ref={searchBarRef}
              onSearch={handleSearch}
              onImageUpload={(file: File) => {
                // Create a FileList-like object for a single file
                const fileList = {
                  length: 1,
                  item: (index: number) => index === 0 ? file : null,
                  [Symbol.iterator]: function* () {
                    yield file
                  }
                } as FileList
                handleImageUpload(fileList)
              }}
            />
          </div>

          {/* Controls */}
          <div className="flex justify-center items-center gap-6 mb-12">
            <Button
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 shadow-xl hover:shadow-2xl transition-all duration-300 px-8 py-4 text-lg font-semibold rounded-2xl"
            >
              <Upload className="w-5 h-5 mr-3" />
              Upload Photos
            </Button>
            
            <div className="flex border-2 border-white/60 rounded-2xl bg-white/80 backdrop-blur-sm shadow-xl p-1">
              <Button
                variant={viewMode === "sphere" ? "default" : "ghost"}
                size="lg"
                onClick={() => setViewMode("sphere")}
                className={viewMode === "sphere" 
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg rounded-xl px-6 py-3" 
                  : "text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl px-6 py-3"
                }
              >
                <Globe className="w-5 h-5 mr-2" />
                3D Sphere
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="lg"
                onClick={() => setViewMode("grid")}
                className={viewMode === "grid" 
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg rounded-xl px-6 py-3" 
                  : "text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl px-6 py-3"
                }
              >
                <Grid3X3 className="w-5 h-5 mr-2" />
                Grid View
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto">
          {viewMode === "sphere" ? (
            <>
              {/* 3D Sphere View */}
              <div className="mb-16">
                <ImageSphere 
                  images={searchResults}
                  highlightedImages={highlightedImages}
                  onImageSelect={handleImageSelect}
                />
              </div>
              
              {/* Search Results Info */}
              <div className="text-center mb-12">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 max-w-md mx-auto">
                  <p className="text-lg text-gray-700 font-medium">
                    {searchQuery ? (
                      <>
                        Found <span className="text-blue-600 font-bold">{searchResults.length}</span> results for 
                        <span className="text-purple-600 font-bold"> "{searchQuery}"</span>
                      </>
                    ) : (
                      <>
                        Showing <span className="text-blue-600 font-bold">{searchResults.length}</span> images
                      </>
                    )}
                  </p>
                </div>
              </div>
            </>
          ) : null}

          {/* Results Grid */}
          {viewMode === "grid" && (
            <div className="mb-12">
              <div className="text-center mb-8">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 max-w-md mx-auto">
                  <p className="text-lg text-gray-700 font-medium">
                    {searchQuery ? (
                      <>
                        Found <span className="text-blue-600 font-bold">{searchResults.length}</span> results for 
                        <span className="text-purple-600 font-bold"> "{searchQuery}"</span>
                      </>
                    ) : (
                      <>
                        Showing <span className="text-blue-600 font-bold">{searchResults.length}</span> images
                      </>
                    )}
                  </p>
                </div>
              </div>
              <ResultsGrid 
                images={searchResults}
                onImageSelect={handleImageSelect}
                highlightedImages={highlightedImages}
              />
            </div>
          )}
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
