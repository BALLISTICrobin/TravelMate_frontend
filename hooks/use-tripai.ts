"use client"

import { useState, useEffect } from 'react'
import { TripAIService } from '@/lib/api'
import { User, ImageData, ImageSearchResponse, TravelChatResponse } from '@/lib/types'
import { toast } from './use-toast'

interface UseTripAIReturn {
  // Authentication
  user: User | null
  isAuthenticated: boolean
  
  // Chat
  sendMessage: (message: string, sessionId?: string) => Promise<TravelChatResponse | null>
  chatLoading: boolean
  
  // Images
  uploadImages: (urls: string[], title?: string, description?: string) => Promise<ImageData[] | null>
  getUserImages: () => Promise<ImageData[] | null>
  searchImages: (query: string, limit?: number) => Promise<ImageSearchResponse | null>
  imageLoading: boolean
  
  // Photobook
  generatePhotobook: (days: Record<string, { description: string; imageUrls: string[] }>) => Promise<any>
  photobookLoading: boolean
  
  // Health
  checkHealth: () => Promise<boolean>
  
  // Utilities
  logout: () => Promise<void>
  refreshUser: () => Promise<User | null>
}

export function useTripAI(): UseTripAIReturn {
  const [user, setUser] = useState<User | null>(null)
  const [chatLoading, setChatLoading] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [photobookLoading, setPhotobookLoading] = useState(false)

  useEffect(() => {
    // Load user from service on mount
    const currentUser = TripAIService.getCurrentUser()
    setUser(currentUser)
    
    // Validate token if user exists
    if (currentUser?.token) {
      TripAIService.validateToken()
        .then(validatedUser => {
          if (validatedUser) {
            setUser(validatedUser as User)
          } else {
            setUser(null)
            TripAIService.clearAuthData()
          }
        })
        .catch(() => {
          setUser(null)
          TripAIService.clearAuthData()
        })
    }
  }, [])

  const sendMessage = async (message: string, sessionId?: string): Promise<TravelChatResponse | null> => {
    try {
      setChatLoading(true)
      const response = await TripAIService.chat({ message, sessionId })
      return response
    } catch (error) {
      console.error('Chat error:', error)
      toast({
        title: "Chat Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      })
      return null
    } finally {
      setChatLoading(false)
    }
  }

  const uploadImages = async (
    urls: string[], 
    title = 'Travel Photos', 
    description = ''
  ): Promise<ImageData[] | null> => {
    if (!user?.id) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to upload images.",
        variant: "destructive"
      })
      return null
    }

    try {
      setImageLoading(true)
      const response = await TripAIService.uploadImages({
        userId: user.id.toString(),
        urls,
        title,
        description
      })
      
      toast({
        title: "Success",
        description: `Uploaded ${urls.length} image(s) successfully.`
      })
      
      return response
    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: "Upload Error",
        description: "Failed to upload images. Please try again.",
        variant: "destructive"
      })
      return null
    } finally {
      setImageLoading(false)
    }
  }

  const getUserImages = async (): Promise<ImageData[] | null> => {
    if (!user?.id) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to view images.",
        variant: "destructive"
      })
      return null
    }

    try {
      setImageLoading(true)
      const response = await TripAIService.getUserImages(user.id.toString())
      return response
    } catch (error) {
      console.error('Get images error:', error)
      toast({
        title: "Error",
        description: "Failed to load images. Please try again.",
        variant: "destructive"
      })
      return null
    } finally {
      setImageLoading(false)
    }
  }

  const searchImages = async (query: string, limit = 10): Promise<ImageSearchResponse | null> => {
    if (!user?.id) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to search images.",
        variant: "destructive"
      })
      return null
    }

    try {
      setImageLoading(true)
      const response = await TripAIService.searchByText({
        userId: user.id.toString(),
        query,
        limit
      })
      return response
    } catch (error) {
      console.error('Search error:', error)
      toast({
        title: "Search Error",
        description: "Failed to search images. Please try again.",
        variant: "destructive"
      })
      return null
    } finally {
      setImageLoading(false)
    }
  }

  const generatePhotobook = async (
    days: Record<string, { description: string; imageUrls: string[] }>
  ): Promise<any> => {
    try {
      setPhotobookLoading(true)
      const response = await TripAIService.processPhotobook({ days })
      
      toast({
        title: "Success",
        description: "Photobook generated successfully!"
      })
      
      return response
    } catch (error) {
      console.error('Photobook error:', error)
      toast({
        title: "Photobook Error",
        description: "Failed to generate photobook. Please try again.",
        variant: "destructive"
      })
      return null
    } finally {
      setPhotobookLoading(false)
    }
  }

  const checkHealth = async (): Promise<boolean> => {
    try {
      await TripAIService.getApplicationHealth()
      return true
    } catch (error) {
      console.error('Health check error:', error)
      return false
    }
  }

  const logout = async (): Promise<void> => {
    try {
      await TripAIService.logout()
      setUser(null)
      
      toast({
        title: "Signed Out",
        description: "Successfully signed out of your account."
      })
    } catch (error) {
      console.error('Logout error:', error)
      // Still clear local data even if backend logout fails
      TripAIService.clearAuthData()
      setUser(null)
    }
  }

  const refreshUser = async (): Promise<User | null> => {
    try {
      const validatedUser = await TripAIService.validateToken()
      const userWithCorrectType = validatedUser as User
      setUser(userWithCorrectType)
      return userWithCorrectType
    } catch (error) {
      console.error('User refresh error:', error)
      setUser(null)
      TripAIService.clearAuthData()
      return null
    }
  }

  return {
    // Authentication
    user,
    isAuthenticated: !!user?.token,
    
    // Chat
    sendMessage,
    chatLoading,
    
    // Images
    uploadImages,
    getUserImages,
    searchImages,
    imageLoading,
    
    // Photobook
    generatePhotobook,
    photobookLoading,
    
    // Health
    checkHealth,
    
    // Utilities
    logout,
    refreshUser
  }
}
