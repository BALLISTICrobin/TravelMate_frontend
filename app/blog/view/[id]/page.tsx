"use client"

import React, { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Edit3, Share2, Download, Calendar, User, Globe, Target, Loader2 } from "lucide-react"
import { getBlogById } from "@/lib/blog-api"
import { BlogResponse } from "@/lib/types"
import { useAuth } from '@/hooks/GoogleAuthProvider'
import dynamic from 'next/dynamic'

// Import CSS for markdown editor
import '@uiw/react-md-editor/markdown-editor.css'

// Dynamically import the MD editor components to avoid SSR issues
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
)

const MarkdownPreview = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default.Markdown),
  { ssr: false }
)

interface BlogViewProps {
  params: Promise<{
    id: string
  }>
}

export default function BlogView({ params }: BlogViewProps) {
  // Auth
  const { user } = useAuth()
  const router = useRouter()
  const resolvedParams = use(params)
  
  const [blog, setBlog] = useState<BlogResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get user ID from auth context
  const userId = user?.id

  useEffect(() => {
    loadBlog()
  }, [resolvedParams.id, userId])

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
      
    } catch (error) {
      console.error('Error loading blog:', error)
      setError('Failed to load blog. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    router.push('/blog/overview')
  }

  const handleEdit = () => {
    // Navigate to edit mode - could be a new page or open editor
    router.push(`/blog/edit/${resolvedParams.id}`)
  }

  const handleShare = () => {
    // Copy link to clipboard
    const url = window.location.href
    navigator.clipboard.writeText(url).then(() => {
      alert('Blog link copied to clipboard!')
    }).catch(() => {
      alert('Failed to copy link')
    })
  }

  const handleDownload = () => {
    if (!blog) return
    
    // Create a text file with the blog content
    const content = `# ${blog.blog_content.title}\n\n${blog.blog_content.Detail}`
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${blog.blog_content.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading blog...</p>
        </div>
      </div>
    )
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Edit3 className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error || 'Blog not found'}</p>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blogs
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={handleBack}
              variant="ghost"
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blogs
            </Button>
            
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleShare}
                variant="outline"
                size="sm"
                className="text-gray-600 hover:text-gray-900"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={handleDownload}
                variant="outline"
                size="sm"
                className="text-gray-600 hover:text-gray-900"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button
                onClick={handleEdit}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Blog Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-sm">
          <CardContent className="p-8">
            {/* Blog Header */}
            <div className="mb-8">
              {/* Meta Information */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <div>
                    <div className="text-xs font-medium text-gray-700">Created</div>
                    <div className="text-sm text-gray-600">
                      {new Date(blog.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4 text-gray-500" />
                  <div>
                    <div className="text-xs font-medium text-gray-700">Tone</div>
                    <div className="text-sm text-gray-600 capitalize">{blog.tone}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-gray-500" />
                  <div>
                    <div className="text-xs font-medium text-gray-700">Language</div>
                    <div className="text-sm text-gray-600">{blog.language}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Edit3 className="w-4 h-4 text-gray-500" />
                  <div>
                    <div className="text-xs font-medium text-gray-700">Words</div>
                    <div className="text-sm text-gray-600">{blog.word_count}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Blog Content */}
            <div className="prose prose-lg max-w-none">
              <div className="bg-white rounded-lg overflow-hidden">
                <div className="markdown-content">
                  <MarkdownPreview 
                    source={blog.blog_content.Detail}
                    style={{ 
                      backgroundColor: 'transparent',
                      color: '#374151',
                      fontSize: '1.125rem',
                      lineHeight: '1.75',
                      padding: '0'
                    }}
                  />
                </div>
                <style jsx>{`
                  .markdown-content :global(img) {
                    max-width: 100%;
                    height: auto;
                    border-radius: 8px;
                    margin: 1.5rem 0;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                  }
                  .markdown-content :global(p) {
                    margin-bottom: 1rem;
                  }
                  .markdown-content :global(h1) {
                    font-size: 2.25rem;
                    font-weight: bold;
                    margin-bottom: 1rem;
                    margin-top: 2rem;
                  }
                  .markdown-content :global(h2) {
                    font-size: 1.875rem;
                    font-weight: 600;
                    margin-bottom: 0.75rem;
                    margin-top: 1.5rem;
                  }
                  .markdown-content :global(h3) {
                    font-size: 1.5rem;
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                    margin-top: 1rem;
                  }
                  .markdown-content :global(.w-md-editor-text) {
                    background: transparent !important;
                  }
                `}</style>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}