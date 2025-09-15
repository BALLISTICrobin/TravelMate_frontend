"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import axios from 'axios'
import { toast } from '@/components/ui/use-toast'
import { useAuthModal } from '@/hooks/use-auth-modal'

interface GoogleUser {
  id: string
  email: string
  name: string
  picture: string
  given_name: string
  family_name: string
  // Backend fields (added after authentication)
  token?: string
  userId?: number  // Changed to number to match database
  // Additional database fields
  first_name?: string
  last_name?: string
  profile_picture?: string
  created_at?: string
  updated_at?: string
  google_id?: string
}

export interface UseGoogleAuthReturn {
  user: GoogleUser | null
  isLoading: boolean
  isSignedIn: boolean
  signIn: () => Promise<void> | undefined
  signOut: (silent?: boolean) => void
  signInWithEmailPassword: (email: string, password: string) => Promise<void>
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
  const buttonRendered = useRef(new Set<string>()) // Track rendered buttons by ID
  const { closeModal } = useAuthModal()
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL

  useEffect(() => {
    // Check if user is stored in localStorage (only on client side)
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('googleUser')
      const authToken = localStorage.getItem('authToken')

      // Both user data and an auth token must exist to be considered signed in.
      if (storedUser && authToken) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (error) {
          console.error('Error parsing stored user:', error)
          signOut(true) // Clear inconsistent state
        }
      } else {
        // If one is missing, clear both for consistency.
        signOut(true)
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

  const signInWithEmailPassword = async (email: string, password: string) => {
    if (!backendUrl) {
      throw new Error("Backend URL is not configured.");
    }
    try {
      setIsLoading(true);
      const response = await axios.post(`${backendUrl}/api/v1/auth/login`, {email});

      // Check for a token and a user identifier like email or userId
      if (response.data && response.data.token && (response.data.email || response.data.userId)) {
        const { token, ...backendUser } = response.data;

        const userData: GoogleUser = {
          id: backendUser.googleId || backendUser.userId || backendUser.email,
          email: backendUser.email,
          name: backendUser.name || `${backendUser.firstName} ${backendUser.lastName}`,
          picture: backendUser.profilePicture || '',
          given_name: backendUser.firstName,
          family_name: backendUser.lastName,
          token: token,
          userId: backendUser.userId,
          google_id: backendUser.googleId,
        };

        localStorage.setItem('authToken', token);
        localStorage.setItem('googleUser', JSON.stringify(userData));
        closeModal()
        setUser(userData);

        toast({
          title: 'Welcome back!',
          description: `Successfully signed in as ${userData.name}`,
        });
      } else {
        throw new Error('Invalid response from server.');
      }
    } catch (error) {
      console.error('Email/Password sign-in failed:', error);
      const errorMessage = axios.isAxiosError(error) && error.response?.data?.message
        ? error.response.data.message
        : 'Invalid email or password.';
      signOut(true); // Clear any partial state
      // Re-throw to be caught in the component
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const authenticateWithBackend = async (userData: GoogleUser, idToken: string) => {
    if (!backendUrl) {
      throw new Error("Backend URL is not configured.")
    }
    try {
      // Construct the payload to match the backend's `GoogleAuthRequest` DTO
      const requestBody = {
        googleId: userData.id,
        email: userData.email,
        name: userData.name,
        firstName: userData.given_name,
        lastName: userData.family_name,
        profilePicture: userData.picture,
        idToken: idToken,
      };

      const response = await axios.post(`${backendUrl}/api/v1/auth/google/login`, requestBody)

      if (response.data && response.data.token) {
        const authToken = response.data.token
        localStorage.setItem('authToken', authToken)
        console.log('Auth token stored successfully.')
      } else {
        throw new Error('Auth token not found in backend response.')
      }
    } catch (error) {
      console.error('Backend authentication failed:', error);
      let errorMessage = 'Could not verify your session with the server.';
      // Extract the specific error message from the backend if it exists
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      throw new Error(errorMessage);
    }
  }

  const handleCredentialResponse = async (response: any) => {
    try {
      setIsLoading(true);
      console.log('Received credential response:', response);

      // Decode the JWT token to get user info
      const payload = JSON.parse(atob(response.credential.split('.')[1]));
      console.log('Decoded payload:', payload);

      const userData: GoogleUser = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        given_name: payload.given_name,
        family_name: payload.family_name,
      };

      // Authenticate with backend to get the application's auth token
      await authenticateWithBackend(userData, response.credential);

      // Store user in localStorage and state
      localStorage.setItem('googleUser', JSON.stringify(userData));
      closeModal()
      setUser(userData);

      toast({
        title: 'Welcome!',
        description: `Successfully signed in as ${userData.name}`,
      });
    } catch (error) {
      console.error('Sign-in error:', error)
      // If backend auth fails, ensure we are fully signed out.
      signOut(true)
      toast({
        title: "Sign-In Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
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

  const signOut = (silent = false) => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('googleUser')
      localStorage.removeItem('authToken')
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
      
      if (!silent) {
        toast({
          title: "Signed Out",
          description: "Successfully signed out of your account",
        })
      }
    }
  }

  return {
    user,
    isLoading,
    isSignedIn: !!user,
    signIn,
    signOut,
    signInWithEmailPassword,
    renderGoogleButton
  }
}