"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { TripAIService } from "@/lib/api"

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  // For development, bypass authentication checks
  const isDevMode = process.env.NODE_ENV === 'development'
  
  if (isDevMode) {
    return <>{children}</>
  }

  const { user, isLoading } = useGoogleAuth()
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        // Check if user is authenticated
        const isAuth = TripAIService.isAuthenticated()
        
        if (!isAuth && !isLoading) {
          // Show login notification and redirect
          router.push('/?login=required')
          return
        }

        if (isAuth && user) {
          setIsAuthenticated(true)
        }
      } catch (error) {
        console.error('Authentication check failed:', error)
        router.push('/?login=required')
      } finally {
        setChecking(false)
      }
    }

    if (!isLoading) {
      checkAuthentication()
    }
  }, [user, isLoading, router])

  // Show loading spinner while checking authentication
  if (isLoading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-6"></div>
          <p className="text-gray-700 text-lg font-medium">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
        <div className="max-w-md w-full mx-auto text-center p-8 bg-white rounded-2xl shadow-xl border border-white/50">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0h-2m7-10V9a4 4 0 00-4-4H9a4 4 0 00-4 4v2m3-2V7a4 4 0 018 0v2" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Authentication Required
          </h2>
          
          <p className="text-gray-600 mb-8 leading-relaxed">
            You need to sign in to access this feature. Please log in to continue.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={() => router.push('/')}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Go to Login
            </button>
            
            <button
              onClick={() => router.back()}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
