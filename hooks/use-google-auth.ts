"use client"

import { useState, useEffect, useRef } from 'react'
import { toast } from './use-toast'

interface GoogleUser {
  id: string
  email: string
  name: string
  picture: string
  given_name: string
  family_name: string
  // Backend fields (added after authentication)
  token?: string
  userId?: string
}

interface UseGoogleAuthReturn {
  user: GoogleUser | null
  isLoading: boolean
  isSignedIn: boolean
  signIn: () => Promise<void>
  signOut: () => void
  renderGoogleButton: (elementId: string) => void
}

declare global {
  interface Window {
    google?: any
    googleSignInCallback?: (response: any) => void
  }
}

export function useGoogleAuth(): UseGoogleAuthReturn {
  const [user, setUser] = useState<GoogleUser | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const buttonRendered = useRef<Set<string>>(new Set()) // Track rendered buttons by ID

  useEffect(() => {
    // Check if user is stored in localStorage (only on client side)
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('tripai_user')
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (error) {
          console.error('Error parsing stored user:', error)
          localStorage.removeItem('tripai_user')
        }
      }

      // Load Google Identity Services
      loadGoogleIdentityServices()
    }
  }, [])

  const loadGoogleIdentityServices = () => {
    if (window.google?.accounts) {
      initializeGoogleAuth()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = initializeGoogleAuth
    script.onerror = () => {
      console.error('Failed to load Google Identity Services')
      toast({
        title: "Error",
        description: "Failed to load Google Sign-In. Please refresh the page.",
        variant: "destructive"
      })
    }
    document.head.appendChild(script)
  }

  const initializeGoogleAuth = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    if (!clientId) {
      console.error('Google Client ID not configured')
      return
    }

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      })
      setIsInitialized(true)
      console.log('Google Auth initialized successfully')
    } catch (error) {
      console.error('Error initializing Google Auth:', error)
      toast({
        title: "Authentication Error",
        description: "Failed to initialize Google Sign-In",
        variant: "destructive"
      })
    }
  }

  const handleCredentialResponse = async (response: any) => {
    try {
      setIsLoading(true)
      console.log('Received credential response:', response)
      
      // Decode the JWT token to get user info
      const payload = JSON.parse(atob(response.credential.split('.')[1]))
      console.log('Decoded payload:', payload)
      
      const userData: GoogleUser = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        given_name: payload.given_name,
        family_name: payload.family_name
      }

      // Send user data to backend and get JWT token
      try {
        const backendResult = await sendUserDataToBackend(userData, response.credential)
        
        // Use backend result if available, otherwise fall back to local data
        const finalUserData = backendResult?.token ? {
          ...userData,
          token: backendResult.token,
          userId: backendResult.userId || backendResult.id
        } : userData

        // Store user in localStorage and state
        localStorage.setItem('tripai_user', JSON.stringify(finalUserData))
        setUser(finalUserData)

        toast({
          title: "Welcome!",
          description: `Successfully signed in as ${userData.name}`,
        })
      } catch (backendError) {
        console.error('Backend authentication failed, proceeding with local auth:', backendError)
        
        // Fall back to local authentication without backend token
        localStorage.setItem('tripai_user', JSON.stringify(userData))
        setUser(userData)

        toast({
          title: "Welcome!",
          description: `Successfully signed in as ${userData.name} (offline mode)`,
        })
      }
    } catch (error) {
      console.error('Sign-in error:', error)
      toast({
        title: "Sign-In Failed",
        description: "Failed to sign in with Google. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const renderGoogleButton = (elementId: string) => {
    if (!isInitialized || !window.google?.accounts) {
      return
    }

    // Check if this specific button has already been rendered and user is signed in
    if (buttonRendered.current.has(elementId) && user) {
      return
    }

    const element = document.getElementById(elementId)
    if (!element) {
      return
    }

    try {
      // Clear the element first
      element.innerHTML = ''
      
      window.google.accounts.id.renderButton(element, {
        theme: "outline",
        size: "large",
        width: 250,
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left"
      })
      
      buttonRendered.current.add(elementId)
      console.log(`Google button rendered successfully for ${elementId}`)
    } catch (error) {
      console.error('Error rendering Google button:', error)
    }
  }

  const signIn = async () => {
    if (!isInitialized || !window.google?.accounts) {
      toast({
        title: "Not Ready",
        description: "Google Sign-In is still loading. Please try again.",
        variant: "destructive"
      })
      return
    }

    try {
      setIsLoading(true)
      // Use One Tap instead of prompt for better compatibility
      window.google.accounts.id.prompt((notification: any) => {
        console.log('One Tap notification:', notification)
        setIsLoading(false)
      })
    } catch (error) {
      console.error('Sign-in error:', error)
      toast({
        title: "Sign-In Failed",
        description: "Failed to sign in with Google. Please try again.",
        variant: "destructive"
      })
      setIsLoading(false)
    }
  }

  const signOut = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('tripai_user')
      setUser(null)
      
      // Clear all rendered button tracking
      buttonRendered.current.clear()
      
      // Clear any existing Google buttons from DOM
      const googleButtons = document.querySelectorAll('.google-signin-button')
      googleButtons.forEach(button => {
        button.innerHTML = ''
      })
      
      // Revoke Google session if available
      if (window.google?.accounts) {
        window.google.accounts.id.disableAutoSelect()
      }
      
      toast({
        title: "Signed Out",
        description: "Successfully signed out of your account",
      })
    }
  }

  const sendUserDataToBackend = async (userData: GoogleUser, idToken: string) => {
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...userData,
          idToken
        }),
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(`Backend authentication failed: ${errorData}`)
      }

      const result = await response.json()
      console.log('Backend authentication successful:', result)
      
      // Store the backend response with JWT token if available
      if (result.token) {
        const userWithToken = {
          ...userData,
          token: result.token,
          userId: result.userId || result.id
        }
        localStorage.setItem('tripai_user', JSON.stringify(userWithToken))
        console.log('Stored user with JWT token')
      }
      
      return result
    } catch (error) {
      console.error('Backend authentication error:', error)
      // Don't show error toast for backend issues - user is still signed in locally
      console.warn('Signed in locally, but couldn\'t sync with server')
      throw error
    }
  }

  return {
    user,
    isLoading,
    isSignedIn: !!user,
    signIn,
    signOut,
    renderGoogleButton
  }
}