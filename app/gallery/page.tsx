"use client"

import { useState } from "react"
import Image from "next/image"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Download, Share2, Heart, ZoomIn } from "lucide-react"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"
import { fetchUserImages, UserImage } from "@/lib/image-service"
import { Footer } from "@/components/footer"
// Removed ProtectedRoute for development
// import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

const galleryItems = [
  {
    id: 1,
    title: "Tropical Paradise",
    description: "AI-generated tropical landscape with crystal clear waters",
    image: "/tropical-beach.png",
    category: "Landscapes",
    likes: 1234,
  },
  {
    id: 2,
    title: "Mountain Serenity",
    description: "Peaceful mountain vista with morning mist",
    image: "/majestic-mountain-vista.png",
    category: "Nature",
    likes: 987,
  },
  {
    id: 3,
    title: "Urban Architecture",
    description: "Modern city skyline with architectural details",
    image: "/modern-architecture.png",
    category: "Architecture",
    likes: 756,
  },
  {
    id: 4,
    title: "Abstract Art",
    description: "Colorful abstract composition with flowing forms",
    image: "/abstract-art.png",
    category: "Abstract",
    likes: 1445,
  },
  {
    id: 5,
    title: "Space Exploration",
    description: "Cosmic scene with nebulas and distant galaxies",
    image: "/space-nebula.png",
    category: "Space",
    likes: 2103,
  },
  {
    id: 6,
    title: "Forest Pathway",
    description: "Enchanted forest path with dappled sunlight",
    image: "/forest-path.png",
    category: "Nature",
    likes: 892,
  },
]

const categories = ["All", "Landscapes", "Nature", "Architecture", "Abstract", "Space"]

// Sample flipbook data for demo - just images like Pokemon book
const sampleFlipbookData = {
  title: "Photo Gallery",
  subtitle: "Image Collection",
  results: {
    "Front Cover": [
      "/tropical-beach.png"
    ],
    "images": [
      "/tropical-beach.png",
      "/majestic-mountain-vista.png",
      "/modern-architecture.png", 
      "/abstract-art.png",
      "/space-nebula.png",
      "/forest-path.png"
    ],
    "Back Cover": [
      "/forest-path.png"
    ]
  }
}

function GalleryPageContent() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [showFlipbook, setShowFlipbook] = useState(false)

  const filteredItems =
    selectedCategory === "All" ? galleryItems : galleryItems.filter((item) => item.category === selectedCategory)

  const itemsPerPage = 4
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const currentItems = filteredItems.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)

  const nextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages)
  }

  const prevPage = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">Gallery Showcase</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore our collection of AI-generated content and creative works. Browse through different categories and
            discover inspiration.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => {
                setSelectedCategory(category)
                setCurrentPage(0)
              }}
              className={`rounded-full px-6 py-2 ${
                selectedCategory === category
                  ? "bg-teal-500 hover:bg-teal-600 text-white"
                  : "hover:bg-teal-50 hover:border-teal-300"
              }`}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 mb-12">
          {currentItems.map((item) => (
            <Card key={item.id} className="group overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className="relative">
                <Image
                  src={item.image || "/placeholder.svg"}
                  alt={item.title}
                  width={800}
                  height={600}
                  className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex space-x-3">
                    <Button
                      size="icon"
                      variant="secondary"
                      onClick={() => setSelectedImage(item.id)}
                      className="rounded-full bg-white/90 hover:bg-white"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="secondary" className="rounded-full bg-white/90 hover:bg-white">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="secondary" className="rounded-full bg-white/90 hover:bg-white">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-white/90 backdrop-blur-sm text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 mb-4">{item.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span className="text-gray-600 text-sm">{item.likes.toLocaleString()}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-teal-600 hover:text-teal-700">
                    View Details
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-4">
            <Button
              variant="outline"
              onClick={prevPage}
              disabled={currentPage === 0}
              className="rounded-full bg-transparent"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex items-center space-x-2">
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentPage ? "bg-teal-500" : "bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              onClick={nextPage}
              disabled={currentPage === totalPages - 1}
              className="rounded-full bg-transparent"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Flipbook Preview Section */}
        <div className="mt-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Interactive Flipbook Preview</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience our interactive flipbook viewer with smooth page transitions and realistic physics.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto">
            <div className="relative bg-gray-100 rounded-lg h-96 flex items-center justify-center">
              {/* Flipbook Mockup */}
              <div className="relative">
                <div className="w-64 h-80 bg-white rounded-lg shadow-lg transform rotate-3 absolute -left-4"></div>
                <div className="w-64 h-80 bg-white rounded-lg shadow-xl transform -rotate-1 relative z-10 border border-gray-200 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-teal-400 to-cyan-600 rounded-lg mb-4 mx-auto"></div>
                    <h3 className="font-semibold text-gray-900">Sample Flipbook</h3>
                    <p className="text-gray-600 text-sm mt-2">Interactive Preview</p>
                  </div>
                </div>
                <div className="w-64 h-80 bg-white rounded-lg shadow-md transform rotate-2 absolute -right-4 top-2"></div>
              </div>
            </div>

            <div className="flex justify-center mt-8 space-x-4">
              <Button 
                className="btn-primary"
                onClick={() => setShowFlipbook(true)}
              >
                Open Flipbook
              </Button>
              <Button variant="outline" className="btn-secondary bg-transparent">
                View Samples
              </Button>
            </div>
          </div>
        </div>

        {/* Flipbook Viewer */}
        {showFlipbook && (
          <ReactFlipbookViewer
            photobookData={sampleFlipbookData}
            onClose={() => setShowFlipbook(false)}
          />
        )}
      </div>
    </div>
  )
}

export default function GalleryPage() {
  // Removed ProtectedRoute wrapper for development
  return <GalleryPageContent />
}
