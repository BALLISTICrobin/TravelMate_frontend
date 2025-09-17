"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Edit3, Sparkles, PenTool, Heart, Loader2, Plus, TrendingUp, Calendar, FileText } from "lucide-react"
import { getUserBlogs } from "@/lib/blog-api"
import { BlogResponse } from "@/lib/types"
import { useAuth } from '@/hooks/GoogleAuthProvider'

type BlogItem = {
  id: number
  title: string
  excerpt: string
  wordCount: number
  tone: string
  language: string
  createdAt: string
  updatedAt: string
}

export default function BlogOverview() {
  // Auth
  const { user } = useAuth()
  const router = useRouter()
  
  const [blogs, setBlogs] = useState<BlogItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({
    totalBlogs: 0,
    totalWords: 0,
    latestDate: ''
  })

  // Get user ID from auth context
  const userId = user?.id

  useEffect(() => {
    loadBlogs()
  }, [userId])

  const loadBlogs = async () => {
    if (!userId) {
      console.log('No user ID available, skipping blog load')
      setIsLoading(false)
      return
    }
    
    try {
      setIsLoading(true)
      setError(null)
      
      const backendBlogs = await getUserBlogs(userId)
      
      // Transform backend blogs to UI format
      const transformedBlogs: BlogItem[] = backendBlogs.map(blog => ({
        id: blog.id,
        title: blog.blog_content.title,
        excerpt: blog.blog_content.Detail.substring(0, 200) + '...',
        wordCount: blog.word_count,
        tone: blog.tone,
        language: blog.language,
        createdAt: blog.created_at,
        updatedAt: blog.updated_at
      }))
      
      setBlogs(transformedBlogs)
      
      // Calculate stats
      const totalWords = transformedBlogs.reduce((sum, blog) => sum + blog.wordCount, 0)
      const latestBlog = transformedBlogs.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0]
      
      setStats({
        totalBlogs: transformedBlogs.length,
        totalWords,
        latestDate: latestBlog?.createdAt || ''
      })
      
    } catch (error) {
      console.error('Error loading blogs:', error)
      setError('Failed to load blogs. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateNew = () => {
    router.push('/blog')
  }

  const handleViewBlog = (blogId: number) => {
    router.push(`/blog/view/${blogId}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 mx-auto">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
          <p className="text-gray-600 text-lg">Loading your blogs...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl flex items-center justify-center mb-4 mx-auto">
            <Edit3 className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={loadBlogs} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative py-20 px-6">
        {/* Background Decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-cyan-400/10 to-blue-400/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm text-purple-700 px-6 py-3 rounded-full text-sm font-medium mb-8 border border-purple-200 shadow-lg">
              <Edit3 className="w-4 h-4" />
              <span>AI-Powered</span>
              <Sparkles className="w-4 h-4" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-purple-700 to-blue-700 bg-clip-text text-transparent">
              My Travel Blogs
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Your collection of AI-generated travel stories and adventures, crafted with creativity and wanderlust
            </p>
            
            {/* Enhanced Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-purple-200 hover:bg-white/90 transition-all duration-300 shadow-lg">
                <div className="text-4xl font-bold text-gray-900 mb-2">{stats.totalBlogs}</div>
                <div className="text-purple-700 font-medium">Total Blogs</div>
                <div className="text-gray-500 text-sm mt-1">Stories Created</div>
              </div>
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-purple-200 hover:bg-white/90 transition-all duration-300 shadow-lg">
                <div className="text-4xl font-bold text-gray-900 mb-2">{stats.totalWords.toLocaleString()}</div>
                <div className="text-purple-700 font-medium">Total Words</div>
                <div className="text-gray-500 text-sm mt-1">Written Content</div>
              </div>
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-purple-200 hover:bg-white/90 transition-all duration-300 shadow-lg">
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {stats.latestDate ? new Date(stats.latestDate).toLocaleDateString() : 'N/A'}
                </div>
                <div className="text-purple-700 font-medium">Latest Blog</div>
                <div className="text-gray-500 text-sm mt-1">Last Created</div>
              </div>
            </div>

            <Button
              onClick={handleCreateNew}
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 text-lg font-semibold rounded-2xl shadow-xl transition-all duration-300 transform hover:scale-105 border-0"
            >
              <Plus className="w-6 h-6 mr-2" />
              Create New Blog
            </Button>
          </div>
        </div>
      </div>

      {/* Blogs Grid */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {blogs.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-12 max-w-md mx-auto border border-purple-200 shadow-lg">
              <Edit3 className="h-16 w-16 text-purple-500 mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">No blogs yet</h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Start your travel blogging journey by creating your first AI-powered blog post.
              </p>
              <Button
                onClick={handleCreateNew}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create First Blog
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <Card 
                key={blog.id} 
                className="group cursor-pointer border-0 shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 transform hover:-translate-y-3 bg-white/95 backdrop-blur-md hover:bg-white overflow-hidden rounded-2xl"
                onClick={() => handleViewBlog(blog.id)}
              >
                <CardContent className="p-0">
                  {/* Card Header with Gradient */}
                  <div className="bg-gradient-to-r from-purple-500 via-violet-500 to-pink-500 p-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white group-hover:text-purple-100 transition-colors line-clamp-2 leading-tight">
                            {blog.title}
                          </h3>
                        </div>
                        <Edit3 className="w-5 h-5 text-white/80 group-hover:text-white transition-colors ml-4 flex-shrink-0" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white backdrop-blur-sm border border-white/30">
                          {blog.tone}
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white backdrop-blur-sm border border-white/30">
                          {blog.language}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 space-y-4">
                    {/* Excerpt */}
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                      {blog.excerpt}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                      <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2">
                        <FileText className="w-4 h-4 mr-2 text-purple-500" />
                        <span className="font-medium">{blog.wordCount} words</span>
                      </div>
                      <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2">
                        <Calendar className="w-4 h-4 mr-2 text-purple-500" />
                        <span className="font-medium">{new Date(blog.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}