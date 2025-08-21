"use client"

import { useState, forwardRef, useImperativeHandle } from "react"
import { Search, Upload, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SearchBarProps {
  onSearch: (query: string, type?: "text" | "image") => void
  onImageUpload: (file: File) => void
}

interface SearchBarRef {
  focus: () => void
}

export const SearchBar = forwardRef<SearchBarRef, SearchBarProps>(
  ({ onSearch, onImageUpload }, ref) => {
    const [query, setQuery] = useState("")
    const [isTyping, setIsTyping] = useState(false)

    useImperativeHandle(ref, () => ({
      focus: () => {
        // Add focus functionality if needed
      }
    }))

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      if (query.trim()) {
        onSearch(query.trim())
      }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file && file.type.startsWith("image/")) {
        onImageUpload(file)
        onSearch(`Uploaded: ${file.name}`, "image")
        // Reset the input so the same file can be uploaded again
        e.target.value = ''
      } else if (file) {
        alert("Please select a valid image file.")
        e.target.value = ''
      }
    }

    const placeholderTexts = [
      "Describe the image you're looking for...",
      "Find sunset photos...",
      "Search for beach landscapes...",
      "Look for city skylines...",
      "Find mountain views..."
    ]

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
                placeholder={placeholderTexts[0]}
                className="relative pl-16 pr-40 py-6 text-lg border-2 border-white/60 rounded-3xl focus:border-blue-500/50 focus:ring-0 shadow-2xl bg-white/90 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:bg-white/95 focus:bg-white"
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
              >
                <ImageIcon className="w-6 h-6" />
              </Button>
            </div>

            {/* Search Button */}
            <Button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl px-8 py-3 font-semibold"
            >
              <Search className="w-5 h-5" />
            </Button>
          </div>
        </form>

        {/* Search Suggestions */}
        {query.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-4 bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/60 z-20">
            <div className="p-6">
              <div className="text-sm text-gray-500 mb-3 font-medium">Quick suggestions:</div>
              <div className="flex flex-wrap gap-3">
                {["nature", "travel", "architecture", "people", "food"].map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setQuery(suggestion)
                      onSearch(suggestion)
                    }}
                    className="text-sm px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-blue-100 hover:to-purple-100 hover:text-blue-600 rounded-xl transition-all duration-300 border border-gray-200/50"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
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
