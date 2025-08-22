"use client"

import { useState, forwardRef, useImperativeHandle, useEffect } from "react"
import { Search, Upload, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SearchBarProps {
  onSearch: (query: string, type?: "text" | "image" | "mixed") => void
  onImageUpload: (file: File) => void
  disabled?: boolean
}

interface SearchBarRef {
  focus: () => void
}

export const SearchBar = forwardRef<SearchBarRef, SearchBarProps>(
  ({ onSearch, onImageUpload, disabled = false }, ref) => {
    const [query, setQuery] = useState("")
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [isTyping, setIsTyping] = useState(false)
    const [currentPlaceholder, setCurrentPlaceholder] = useState("")
    const [placeholderIndex, setPlaceholderIndex] = useState(0)
    const [charIndex, setCharIndex] = useState(0)
    const [isDeleting, setIsDeleting] = useState(false)

    const placeholderTexts = [
      "Describe the image you're looking for...",
      "Find sunset photos...",
      "Search for beach landscapes...",
      "Look for city skylines...",
      "Find mountain views...",
      "Search for nature scenes...",
      "Look for travel destinations..."
    ]

    useEffect(() => {
      const currentText = placeholderTexts[placeholderIndex]
      
      const typingTimer = setTimeout(() => {
        if (!isDeleting) {
          // Typing
          if (charIndex < currentText.length) {
            setCurrentPlaceholder(currentText.slice(0, charIndex + 1))
            setCharIndex(charIndex + 1)
          } else {
            // Wait before deleting
            setTimeout(() => setIsDeleting(true), 2000)
          }
        } else {
          // Deleting
          if (charIndex > 0) {
            setCurrentPlaceholder(currentText.slice(0, charIndex - 1))
            setCharIndex(charIndex - 1)
          } else {
            // Move to next placeholder
            setIsDeleting(false)
            setPlaceholderIndex((placeholderIndex + 1) % placeholderTexts.length)
          }
        }
      }, isDeleting ? 50 : 100)

      return () => clearTimeout(typingTimer)
    }, [charIndex, isDeleting, placeholderIndex, placeholderTexts])

    useImperativeHandle(ref, () => ({
      focus: () => {
        // Add focus functionality if needed
      }
    }))

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      
      // Determine search type based on what's provided
      if (query.trim() && selectedImage) {
        // Mixed search: both text and image
        onSearch(query.trim(), "mixed")
      } else if (query.trim()) {
        // Text-only search
        onSearch(query.trim(), "text")
      } else if (selectedImage) {
        // Image-only search
        onSearch("", "image")
      }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file && file.type.startsWith("image/")) {
        setSelectedImage(file)
        onImageUpload(file)
        // Reset the input so the same file can be uploaded again
        e.target.value = ''
      } else if (file) {
        alert("Please select a valid image file.")
        e.target.value = ''
      }
    }

    const removeSelectedImage = () => {
      setSelectedImage(null)
    }

    return (
      <div className="relative">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative flex items-center group">
            {/* Search Input */}
            <div className="relative flex-1">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl blur-xl transition-all duration-300 group-hover:blur-2xl group-hover:from-blue-500/30 group-hover:to-purple-500/30"></div>
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6 z-10" />
              <Input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setIsTyping(true)
                  setTimeout(() => setIsTyping(false), 1000)
                }}
                placeholder={currentPlaceholder + (charIndex === currentPlaceholder.length && !isDeleting ? '|' : '')}
                className="relative pl-16 pr-40 py-6 text-lg border-2 border-white/60 rounded-3xl focus:border-blue-500/50 focus:ring-0 shadow-2xl bg-white/90 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:bg-white/95 focus:bg-white"
                disabled={disabled}
              />
            </div>

            {/* Image Upload Button */}
            <div className="absolute right-20 top-1/2 transform -translate-y-1/2 z-10">
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => document.getElementById('image-upload')?.click()}
                className="text-gray-500 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 transition-all duration-300 rounded-xl p-3"
                title="Upload an image to search"
                disabled={disabled}
              >
                <ImageIcon className="w-6 h-6" />
              </Button>
            </div>

            {/* Search Button */}
            <Button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl px-8 py-3 font-semibold"
              disabled={disabled}
            >
              <Search className="w-5 h-5" />
            </Button>
          </div>
        </form>

        {/* Selected Image Preview */}
        {selectedImage && (
          <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50">
            <div className="flex items-center space-x-3">
              <div className="relative w-12 h-12 rounded-lg overflow-hidden">
                <img
                  src={URL.createObjectURL(selectedImage)}
                  alt="Selected for search"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{selectedImage.name}</p>
                <p className="text-xs text-gray-500">Ready for search</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removeSelectedImage}
                className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg p-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>
          </div>
        )}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="absolute top-full left-6 mt-2 text-sm text-blue-500 flex items-center bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg shadow-lg">
            <div className="animate-pulse mr-2 w-2 h-2 bg-blue-500 rounded-full"></div>
            Searching as you type...
          </div>
        )}
      </div>
    )
  }
)

SearchBar.displayName = "SearchBar"
