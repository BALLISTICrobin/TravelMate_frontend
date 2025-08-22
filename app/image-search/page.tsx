"use client"

import { useState, useRef } from "react"
import { 
  SearchBar, 
  ImageSphere, 
  UploadModal, 
  FloatingImageView 
} from "@/components/image-search"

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
  const searchBarRef = useRef(null)

  const handleSearch = (query: string, type: "text" | "image" = "text") => {
    setSearchQuery(query)
    
    if (!query.trim()) {
      setSearchResults(SAMPLE_IMAGES)
      setHighlightedImages([])
      return
    }

    // Enhanced search with dummy results for nature and travel
    let results = SAMPLE_IMAGES.filter(image => 
      image.title.toLowerCase().includes(query.toLowerCase()) ||
      image.description.toLowerCase().includes(query.toLowerCase()) ||
      image.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    )

    // Add dummy results for specific search terms
    if (query.toLowerCase().includes('nature')) {
      const natureResults = [
        {
          id: 'nature-1',
          url: 'https://i.ibb.co/PzxjMJyb/aarn-giri-3t-YZj-GSBwbk-unsplash.jpg',
          title: 'Mountain Landscape',
          description: 'Beautiful mountain vista with rolling hills',
          tags: ['nature', 'mountains', 'landscape']
        },
        {
          id: 'nature-2',
          url: 'https://i.ibb.co/G3pSkyZ9/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg',
          title: 'Forest Path',
          description: 'Serene forest pathway through tall trees',
          tags: ['nature', 'forest', 'trees', 'path']
        },
        {
          id: 'nature-3',
          url: 'https://i.ibb.co/tMz38X5s/anh-nguyen-kc-A-c3f-3-FE-unsplash.jpg',
          title: 'Ocean Waves',
          description: 'Crashing waves on a pristine beach',
          tags: ['nature', 'ocean', 'waves', 'beach']
        }
      ]
      results = [...natureResults, ...results]
    }

    if (query.toLowerCase().includes('travel')) {
      const travelResults = [
        {
          id: 'travel-1',
          url: 'https://i.ibb.co/C58cPYpn/christian-lambert-vm-IWr0-Nnp-CQ-unsplash-jpg.jpg',
          title: 'City Architecture',
          description: 'Modern urban architecture and skyline',
          tags: ['travel', 'city', 'architecture', 'urban']
        },
        {
          id: 'travel-2',
          url: 'https://i.ibb.co/Cs7Cn651/damiano-baschiera-h-FXZ5c-Nfk-Ok-unsplash-jpg.jpg',
          title: 'Historic Bridge',
          description: 'Ancient bridge over flowing river',
          tags: ['travel', 'historic', 'bridge', 'architecture']
        },
        {
          id: 'travel-3',
          url: 'https://i.ibb.co/qMLTbWcG/anete-lusina-r-FKBUw-Lg-WQ-unsplash-jpg.jpg',
          title: 'Cultural Market',
          description: 'Vibrant local market with traditional crafts',
          tags: ['travel', 'culture', 'market', 'local']
        }
      ]
      results = [...travelResults, ...results]
    }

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
    <div className="relative min-h-screen overflow-hidden">
      {/* Full Background ImageSphere */}
      <div className="fixed inset-0 w-full h-full">
        <ImageSphere 
          images={searchResults}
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
          </div>

          {/* Search Bar - Floating */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50 p-2">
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
          </div>

          {/* Upload Button */}
          <div className="flex justify-center mb-6">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 text-white shadow-xl hover:shadow-2xl transition-all duration-300 px-8 py-4 text-lg font-semibold rounded-2xl flex items-center gap-3"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload Photos
            </button>
          </div>

          {/* Search Results Panel - Wide format below upload button */}
          {searchQuery && searchResults.length > 0 && (
            <div className="max-w-6xl mx-auto mb-8">
              <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
                {/* Results Header */}
                <div className="p-6 border-b border-gray-200/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800 text-lg">
                      Found <span className="text-blue-600">{searchResults.length}</span> results for "<span className="text-purple-600">{searchQuery}</span>"
                    </h3>
                    <button
                      onClick={() => {
                        setSearchQuery("")
                        setSearchResults(SAMPLE_IMAGES)
                        setHighlightedImages([])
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
                    {searchResults.slice(0, 12).map((image) => (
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
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {searchResults.length > 12 && (
                    <div className="mt-6 text-center">
                      <button className="text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-6 py-3 rounded-xl transition-colors">
                        View all {searchResults.length} results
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
            3D Sphere Mode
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
