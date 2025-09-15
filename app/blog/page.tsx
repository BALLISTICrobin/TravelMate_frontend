"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { PenTool, Sparkles, Wand2, FileText, Edit3, Save, RefreshCw } from "lucide-react"
import dynamic from 'next/dynamic'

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
  includeItinerary: boolean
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
  const [formData, setFormData] = useState<BlogFormData>({
    topic: '',
    language: 'English',
    tone: 'Informative',
    creativity: 50,
    includeItinerary: false
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedBlog, setGeneratedBlog] = useState<string>('')
  const [blogData, setBlogData] = useState<BlogResponse | null>(null)
  const [editedContent, setEditedContent] = useState<string>('')
  const [showEditor, setShowEditor] = useState(false)

  const languages = ['English', 'Italian', 'French', 'Spanish', 'German', 'Portuguese', 'Japanese', 'Chinese']
  const tones = ['Formal', 'Casual', 'Travelogue', 'Professional', 'Informative', 'Creative', 'Academic']

  const getCreativityLabel = (value: number) => {
    if (value < 33) return 'Low'
    if (value < 67) return 'Medium'
    return 'High'
  }

  const handleGenerate = async () => {
    if (!formData.topic.trim()) return

    setIsGenerating(true)
    try {
      const response = await fetch('/api/blog-sample', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: formData.topic,
          language: formData.language,
          tone: formData.tone,
          creativity: getCreativityLabel(formData.creativity),
          includeItinerary: formData.includeItinerary
        })
      })

      if (!response.ok) throw new Error('Failed to generate blog')

      const data = await response.json()
      setGeneratedBlog(data.markdown)
      setEditedContent(data.markdown)
      setBlogData(data)
      setShowEditor(true)
    } catch (error) {
      console.error('Error generating blog:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = () => {
    console.log('Saving blog content:', {
      originalContent: generatedBlog,
      editedContent: editedContent,
      wordCount: editedContent.split(/\s+/).length,
      savedAt: new Date().toISOString()
    })
    alert('Blog saved successfully! Check console for details.')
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

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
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
              className="max-w-4xl mx-auto"
            >
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="space-y-6">
                    {/* Topic Input */}
                    <div className="space-y-2">
                      <Input
                        placeholder="Enter your blog topic (e.g., Best travel destinations in Europe)"
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        className="text-lg p-4 border-gray-200 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
                      />
                    </div>

                    {/* Options Row */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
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

                      {/* Itinerary Toggle */}
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="itinerary"
                          checked={formData.includeItinerary}
                          onCheckedChange={(checked) => setFormData({ ...formData, includeItinerary: checked })}
                        />
                        <Label htmlFor="itinerary" className="text-sm font-medium text-gray-700">
                          Search tour itinerary
                        </Label>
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
                      >
                        <Save className="w-5 h-5 mr-2" />
                        Save Blog
                      </Button>
                    </motion.div>
                  </div>

                  {blogData && (
                    <div className="mt-6 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Topic:</span>
                          <p className="text-gray-600">{blogData.topic}</p>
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
                          <p className="text-gray-600">{new Date(blogData.generatedAt).toLocaleTimeString()}</p>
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