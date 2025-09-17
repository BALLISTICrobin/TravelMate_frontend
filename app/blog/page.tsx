"use client"

import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PenTool, Sparkles, Wand2, FileText, Edit3, Save, RefreshCw } from "lucide-react"
import dynamic from 'next/dynamic'
import { generateBlog, updateBlog } from '@/lib/blog-api'
import { uploadMultipleToImgBB } from '@/lib/image-upload'
import { TripAIService } from '@/lib/api'
import { BlogResponse as ApiBlogResponse } from '@/lib/types'
import { useAuth } from '@/hooks/GoogleAuthProvider'

// Dynamically import the MD editor to avoid SSR issues
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
)

interface BlogFormData {
  topic: string
  language: string
  tone: string
  creativity: number
}

interface BlogResponse {
  markdown: string
  wordCount: number
  generatedAt: string
  topic: string
  language: string
  tone: string
  creativity: string
}

export default function BlogPage() {
  // Auth
  const { user } = useAuth()
  
  const [formData, setFormData] = useState<BlogFormData>({
    topic: '',
    language: 'English',
    tone: 'travel',
    creativity: 50
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedBlog, setGeneratedBlog] = useState<string>('')
  const [blogData, setBlogData] = useState<ApiBlogResponse | null>(null)
  const [editedContent, setEditedContent] = useState<string>('')
  const [showEditor, setShowEditor] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  // Images
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([])
  const [isUploadingImages, setIsUploadingImages] = useState(false)
  const [uploadErrors, setUploadErrors] = useState<string[]>([])
  // Itinerary search & selection
  const [itinQuery, setItinQuery] = useState('')
  const [itinResults, setItinResults] = useState<any[]>([])
  const [itinLoading, setItinLoading] = useState(false)
  const [selectedItinerary, setSelectedItinerary] = useState<any | null>(null)

  // Get user ID from auth context
  const userId = user?.id

  const languages = ['English', 'Italian', 'French', 'Spanish', 'German', 'Portuguese', 'Japanese', 'Chinese']
  const tones = ['travel', 'formal', 'casual', 'professional', 'informative', 'creative', 'academic']

  const getCreativityLabel = (value: number) => {
    if (value < 33) return 'Low'
    if (value < 67) return 'Medium'
    return 'High'
  }

  // Handle image file selection and upload to ImgBB
  const onSelectImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    setSelectedFiles(files)
    setIsUploadingImages(true)
    setUploadErrors([])
    try {
      const result = await uploadMultipleToImgBB(files)
      setUploadedImageUrls(result.successful)
      if (result.failed.length > 0) {
        setUploadErrors(result.failed.map(f => `${f.file}: ${f.error}`))
      }
    } catch (err) {
      setUploadErrors([err instanceof Error ? err.message : 'Unknown upload error'])
    } finally {
      setIsUploadingImages(false)
    }
  }

  // Build detailed itinerary context to append to prompt
  const buildItineraryContext = (it: any): string => {
    try {
      const root = (it as any)?.itinerary?.itinerary || (it as any)?.itinerary || it || {}
      const ov = root.overview || {}
      const cities = root.Cities || []
      
      let ctx = `Use the following detailed itinerary context to tailor the travel blog:\n\n`
      
      // Overview information
      ctx += `TRIP OVERVIEW:\n`
      ctx += `- Destination: ${ov.destination_location || 'destination'}\n`
      ctx += `- Duration: ${ov.duration_days || 'unknown'} days (${ov.start_date || 'unknown'} to ${ov.end_date || 'unknown'})\n`
      ctx += `- Travelers: ${ov.people_count || 'unknown'} people\n`
      ctx += `- Estimated Cost: $${ov.Estimated_overall_cost || 'unknown'}\n`
      if (ov.summary) ctx += `- Summary: ${ov.summary}\n`
      
      // Detailed city-by-city breakdown
      ctx += `\nDETAILED ITINERARY:\n`
      
      cities.forEach((city: any, cityIndex: number) => {
        ctx += `\n--- CITY ${cityIndex + 1}: ${city.travel?.to || 'Unknown City'} ---\n`
        
        // Travel information
        if (city.travel) {
          ctx += `Travel: ${city.travel.from} → ${city.travel.to} (${city.travel.estimate_time}h by ${city.travel.option}, ~$${city.travel.estimate_price})\n`
        }
        
        // Accommodation details
        if (city.Accomodation) {
          const acc = city.Accomodation
          ctx += `\nAccommodation: ${acc.name}\n`
          ctx += `- Description: ${acc.description}\n`
          ctx += `- Rating: ${acc.rating}/5 (${acc.review_count} reviews)\n`
          ctx += `- Price: $${acc.price?.amount || 'unknown'} ${acc.price?.currency || ''}\n`
          ctx += `- Address: ${acc.address}\n`
          if (acc.amenities && acc.amenities.length > 0) {
            ctx += `- Amenities: ${acc.amenities.join(', ')}\n`
          }
        }
        
        // Daily activities
        if (city.days && city.days.length > 0) {
          ctx += `\nDaily Activities:\n`
          city.days.forEach((day: any) => {
            ctx += `\n${day.day_number} - ${day.title} (${day.date}):\n`
            ctx += `Description: ${day.description}\n`
            
            if (day.activities && day.activities.length > 0) {
              ctx += `Activities:\n`
              day.activities.forEach((activity: any, actIndex: number) => {
                ctx += `  ${actIndex + 1}. ${activity.title} (${activity.tag})\n`
                ctx += `     - Description: ${activity.description}\n`
                ctx += `     - Duration: ${activity.minimum_duration}\n`
                ctx += `     - Rating: ${activity.Ratings}/5 (${activity.NumberOfReview} reviews)\n`
                ctx += `     - Address: ${activity.address}\n`
              })
            }
          })
        }
      })
      
      ctx += `\nPlease use this comprehensive itinerary information to create a detailed, informative travel blog that covers the specific destinations, accommodations, activities, and experiences mentioned above.`
      
      return ctx
    } catch (error) {
      console.error('Error building itinerary context:', error)
      return ''
    }
  }

  // Build short summary for UI preview only
  const buildItinerarySummary = (it: any): string => {
    try {
      const root = (it as any)?.itinerary?.itinerary || (it as any)?.itinerary || it || {}
      const ov = root.overview || {}
      const dest = ov.destination_location || ov.destination || 'destination'
      const duration = ov.duration_days || 'unknown'
      const cities = root.Cities || []
      const cityNames = cities.map((c: any) => c.travel?.to).filter(Boolean).join(', ')
      
      return `Detailed itinerary for ${dest} (${duration} days)${cityNames ? ` visiting ${cityNames}` : ''} - includes accommodations, activities, ratings, and descriptions.`
    } catch {
      return 'Detailed itinerary context selected'
    }
  }

  // Debounced itinerary search
  useEffect(() => {
    let timer: any
    const q = itinQuery.trim()
    if (!q) {
      setItinResults([])
      return
    }
    setItinLoading(true)
    timer = setTimeout(async () => {
      if (!userId) {
        console.log('No user ID available for itinerary search')
        setItinResults([])
        setItinLoading(false)
        return
      }
      
      try {
        const res = await TripAIService.searchItineraries(userId, q, 4, false)
        setItinResults(Array.isArray(res) ? res.slice(0, 4) : [])
      } catch (e) {
        console.error('Itinerary search failed', e)
        setItinResults([])
      } finally {
        setItinLoading(false)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [itinQuery])

  const handleGenerate = async () => {
    if (!formData.topic.trim()) return
    if (!userId) {
      alert('Please sign in to generate blogs.')
      return
    }

    setIsGenerating(true)
    try {
      const itineraryContext = selectedItinerary ? `\n\n${buildItineraryContext(selectedItinerary)}` : ''
      const blogRequest = {
        tone: formData.tone,
        language: formData.language,
        creativity: getCreativityLabel(formData.creativity),
        user_prompt: formData.topic + itineraryContext,
        user_images: uploadedImageUrls.length > 0 ? uploadedImageUrls : [""]
      }

      const response = await generateBlog(userId, blogRequest)
      
      const markdown = response.blog_content.Detail
      setGeneratedBlog(markdown)
      setEditedContent(markdown)
      setBlogData(response)
      setShowEditor(true)
    } catch (error) {
      console.error('Error generating blog:', error)
      alert('Failed to generate blog. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!blogData || !userId) return

    setIsSaving(true)
    try {
      const updateRequest = {
        blog_content: {
          title: blogData.blog_content.title,
          Detail: editedContent
        }
      }

      await updateBlog(blogData.id, userId, updateRequest)
      setGeneratedBlog(editedContent) // Update original content
      alert('Blog saved successfully!')
    } catch (error) {
      console.error('Error saving blog:', error)
      alert('Failed to save blog. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const getWordCount = (text: string) => {
    return text.trim() ? text.trim().split(/\s+/).length : 0
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/10 to-blue-400/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
        </div>

  <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              {/* Hero Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-6 py-3 rounded-full text-sm font-medium"
              >
                <PenTool className="w-4 h-4" />
                <span>AI-Powered</span>
                <Sparkles className="w-4 h-4" />
              </motion.div>

              {/* Main Headline */}
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
                <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  AI-Powered Blog Generator
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
                Generate and edit travel blogs instantly with AI.
              </p>
            </motion.div>

            {/* Input Section */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="max-w-5xl mx-auto"
            >
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="space-y-6">
                    {/* Prompt Textarea (wider & taller) */}
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Enter your blog prompt (e.g., Best travel destinations in Europe). You can also select an itinerary below for extra context."
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        className="text-lg p-4 border-gray-200 focus:border-purple-500 focus:ring-purple-500 rounded-xl min-h-36"
                      />
                    </div>

                    {/* Itinerary Search and Select */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium text-gray-700">Add itinerary context (optional)</Label>
                      {selectedItinerary ? (
                        <div className="flex items-center justify-between bg-purple-50 border border-purple-200 rounded-lg p-3">
                          <div className="text-sm text-purple-900 line-clamp-2">
                            {buildItinerarySummary(selectedItinerary)}
                          </div>
                          <Button variant="secondary" className="ml-4" onClick={() => setSelectedItinerary(null)}>Clear</Button>
                        </div>
                      ) : (
                        <div className="relative">
                          <Input
                            placeholder="Search your itineraries (destination, summary, etc.)"
                            value={itinQuery}
                            onChange={(e) => setItinQuery(e.target.value)}
                            className="bg-white border-gray-200 focus:border-purple-300"
                          />
                          {(itinLoading || itinResults.length > 0) && (
                            <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-auto">
                              {itinLoading && (
                                <div className="p-3 text-sm text-gray-500">Searching...</div>
                              )}
                              {!itinLoading && itinResults.length === 0 && (
                                <div className="p-3 text-sm text-gray-500">No results</div>
                              )}
                              {!itinLoading && itinResults.map((item, idx) => {
                                const root: any = item?.itinerary?.itinerary || item?.itinerary || item || {}
                                const ov: any = root.overview || {}
                                const title = ov.destination_location || ov.destination || 'Trip Itinerary'
                                const subtitle = ov.summary || `${ov.start_location || ''} → ${ov.destination_location || ''}`
                                return (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      setSelectedItinerary(item)
                                      setItinQuery('')
                                      setItinResults([])
                                    }}
                                    className="w-full text-left p-3 hover:bg-purple-50"
                                  >
                                    <div className="font-medium text-gray-900">{title}</div>
                                    <div className="text-xs text-gray-600 line-clamp-2">{subtitle}</div>
                                  </button>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )}
                      <p className="text-xs text-gray-500">Selected itinerary (if any) will be appended to your prompt to improve blog quality. Backend request shape remains unchanged.</p>
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Add images (optional)</Label>
                      <Input type="file" multiple accept="image/*" onChange={onSelectImages} className="bg-white border-gray-200" />
                      {isUploadingImages && (
                        <div className="text-sm text-gray-600">Uploading images to ImgBB...</div>
                      )}
                      {uploadedImageUrls.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                          {uploadedImageUrls.map((url, i) => (
                            <img key={i} src={url} alt={`uploaded-${i}`} className="w-full h-20 object-cover rounded-lg border" />
                          ))}
                        </div>
                      )}
                      {uploadErrors.length > 0 && (
                        <div className="text-xs text-red-600">{uploadErrors.join(' | ')}</div>
                      )}
                    </div>

                    {/* Options Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      {/* Language */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Language</Label>
                        <Select value={formData.language} onValueChange={(value) => setFormData({ ...formData, language: value })}>
                          <SelectTrigger className="border-gray-200 rounded-lg">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {languages.map((lang) => (
                              <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Tone */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Tone</Label>
                        <Select value={formData.tone} onValueChange={(value) => setFormData({ ...formData, tone: value })}>
                          <SelectTrigger className="border-gray-200 rounded-lg">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {tones.map((tone) => (
                              <SelectItem key={tone} value={tone}>{tone}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Creativity */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">
                          Creativity: {getCreativityLabel(formData.creativity)}
                        </Label>
                        <div className="px-3 py-2">
                          <Slider
                            value={[formData.creativity]}
                            onValueChange={(value) => setFormData({ ...formData, creativity: value[0] })}
                            max={100}
                            step={1}
                            className="w-full"
                          />
                        </div>
                      </div>

                      {/* Generate Button */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          onClick={handleGenerate}
                          disabled={!formData.topic.trim() || isGenerating}
                          size="lg"
                          className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white py-3 px-8 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          {isGenerating ? (
                            <>
                              <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-5 h-5 mr-2" />
                              Generate Blog
                            </>
                          )}
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="space-y-8"
        >
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: 1,
                title: "Enter Topic & Options",
                description: "Provide your topic and customize language, tone, and creativity settings.",
                icon: FileText,
                gradient: "from-purple-500 to-pink-500"
              },
              {
                step: 2,
                title: "AI Generates Markdown Blog",
                description: "Our AI creates comprehensive blog content in Markdown format.",
                icon: Wand2,
                gradient: "from-blue-500 to-cyan-500"
              },
              {
                step: 3,
                title: "Edit Inline in Real-Time",
                description: "Use our inline editor to modify and perfect your content instantly.",
                icon: Edit3,
                gradient: "from-emerald-500 to-teal-500"
              },
              {
                step: 4,
                title: "Save & Export",
                description: "Save your edited blog and export it for publishing anywhere.",
                icon: Save,
                gradient: "from-orange-500 to-red-500"
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
              >
                <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-6 text-center space-y-4">
                    <div className={`w-16 h-16 mx-auto bg-gradient-to-br ${item.gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                      <item.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Step {item.step}</h3>
                    <h4 className="font-medium text-gray-800">{item.title}</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Blog Editor Section */}
      {showEditor && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Blog Editor</h2>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                      Words: {getWordCount(editedContent)}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="rounded-xl overflow-hidden shadow-lg">
                    <MDEditor
                      value={editedContent}
                      onChange={(value) => setEditedContent(value || '')}
                      preview="edit"
                      hideToolbar={false}
                      height={600}
                      data-color-mode="light"
                    />
                  </div>

                  <div className="flex justify-center">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button 
                        onClick={handleSave} 
                        size="lg"
                        className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-8 py-3 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <>
                            <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-5 h-5 mr-2" />
                            Save Blog
                          </>
                        )}
                      </Button>
                    </motion.div>
                  </div>

                  {blogData && (
                    <div className="mt-6 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Topic:</span>
                          <p className="text-gray-600">{blogData.user_prompt}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Language:</span>
                          <p className="text-gray-600">{blogData.language}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Tone:</span>
                          <p className="text-gray-600">{blogData.tone}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Generated:</span>
                          <p className="text-gray-600">{new Date(blogData.created_at).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      )}
    </div>
  )
}