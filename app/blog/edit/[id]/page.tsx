"use client"

import React, { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Save, RefreshCw, Eye, Edit3, Calendar, Globe, Target, Loader2 } from "lucide-react"
import { getBlogById, updateBlog } from "@/lib/blog-api"
import { BlogResponse } from "@/lib/types"
import dynamic from 'next/dynamic'
import { useAuth } from '@/hooks/GoogleAuthProvider'

// Dynamically import the MD editor to avoid SSR issues
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
)

interface BlogEditProps {
  params: Promise<{
    id: string
  }>
}

export default function BlogEdit({ params }: BlogEditProps) {
  // Auth
  const { user } = useAuth()
  const router = useRouter()
  const resolvedParams = use(params)
  
  const [blog, setBlog] = useState<BlogResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editedContent, setEditedContent] = useState<string>('')
  const [editedTitle, setEditedTitle] = useState<string>('')
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  // Get user ID from auth context
  const userId = user?.id

  useEffect(() => {
    loadBlog()
  }, [resolvedParams.id, userId])

  useEffect(() => {
    if (blog) {
      const contentChanged = editedContent !== blog.blog_content.Detail
      const titleChanged = editedTitle !== blog.blog_content.title
      setHasUnsavedChanges(contentChanged || titleChanged)
    }
  }, [editedContent, editedTitle, blog])

  const loadBlog = async () => {
    if (!userId) {
      console.log('No user ID available, skipping blog load')
      setIsLoading(false)
      return
    }
    
    try {
      setIsLoading(true)
      setError(null)
      
      const blogData = await getBlogById(parseInt(resolvedParams.id), userId)
      setBlog(blogData)
      setEditedContent(blogData.blog_content.Detail)
      setEditedTitle(blogData.blog_content.title)
      
    } catch (error) {
      console.error('Error loading blog:', error)
      setError('Failed to load blog. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    if (!blog || !userId) return

    setIsSaving(true)
    try {
      const updateRequest = {
        blog_content: {
          title: editedTitle,
          Detail: editedContent
        }
      }

      await updateBlog(blog.id, userId, updateRequest)
      
      // Update local state
      setBlog(prev => prev ? {
        ...prev,
        blog_content: {
          title: editedTitle,
          Detail: editedContent
        }
      } : null)
      
      setHasUnsavedChanges(false)
      alert('Blog saved successfully!')
    } catch (error) {
      console.error('Error saving blog:', error)
      alert('Failed to save blog. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleBack = () => {
    if (hasUnsavedChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to leave?')) {
        router.push(`/blog/view/${resolvedParams.id}`)
      }
    } else {
      router.push(`/blog/view/${resolvedParams.id}`)
    }
  }

  const handlePreview = () => {
    router.push(`/blog/view/${resolvedParams.id}`)
  }

  const getWordCount = (text: string) => {
    return text.trim() ? text.trim().split(/\s+/).length : 0
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-purple-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading blog editor...</p>
        </div>
      </div>
    )
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Edit3 className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error || 'Blog not found'}</p>
          <Button onClick={() => router.push('/blog/overview')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blogs
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                onClick={handleBack}
                variant="ghost"
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              <div className="hidden md:block">
                <h1 className="text-xl font-semibold text-gray-900">
                  Editing: {blog.blog_content.title}
                </h1>
                {hasUnsavedChanges && (
                  <p className="text-sm text-orange-600">You have unsaved changes</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                Words: {getWordCount(editedContent)}
              </span>
              
              <Button
                onClick={handlePreview}
                variant="outline"
                size="sm"
                className="text-gray-600 hover:text-gray-900"
              >
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              
              <Button
                onClick={handleSave}
                size="sm"
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                disabled={isSaving || !hasUnsavedChanges}
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-sm">
            <CardContent className="p-8">
              {/* Title Editor */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blog Title
                </label>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full text-2xl font-bold border-0 border-b-2 border-gray-200 focus:border-purple-500 bg-transparent outline-none transition-colors duration-200 pb-2"
                  placeholder="Enter blog title..."
                />
              </div>

              {/* Blog Metadata */}
              <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-purple-500" />
                    <div>
                      <div className="font-medium text-gray-700">Created</div>
                      <div className="text-gray-600">
                        {new Date(blog.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-purple-500" />
                    <div>
                      <div className="font-medium text-gray-700">Tone</div>
                      <div className="text-gray-600 capitalize">{blog.tone}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4 text-purple-500" />
                    <div>
                      <div className="font-medium text-gray-700">Language</div>
                      <div className="text-gray-600">{blog.language}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Edit3 className="w-4 h-4 text-purple-500" />
                    <div>
                      <div className="font-medium text-gray-700">Original Words</div>
                      <div className="text-gray-600">{blog.word_count}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Markdown Editor */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Blog Content (Markdown)
                </label>
                
                <div className="rounded-xl overflow-hidden shadow-lg border border-gray-200">
                  {MDEditor && (
                    <MDEditor
                      value={editedContent}
                      onChange={(val) => setEditedContent(val || '')}
                      height={600}
                      data-color-mode="light"
                      hideToolbar={false}
                      visibleDragbar={false}
                    />
                  )}
                </div>
              </div>

              {/* Save Footer */}
              <div className="mt-8 flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="text-sm text-gray-600">
                  {hasUnsavedChanges ? (
                    <span className="text-orange-600 font-medium">Unsaved changes</span>
                  ) : (
                    <span className="text-green-600 font-medium">All changes saved</span>
                  )}
                </div>
                
                <Button
                  onClick={handleSave}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-lg transition-all duration-300"
                  disabled={isSaving || !hasUnsavedChanges}
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}