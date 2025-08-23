import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define routes that require authentication
const protectedRoutes = [
  '/photobook',
  '/create-photobook', 
  '/gallery',
  '/itinerary',
  '/image-search'
]

// Define API routes that require authentication
const protectedApiRoutes = [
  '/api/images',
  '/api/search',
  '/api/photobook/process'
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Check if the current path is a protected route
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  )
  
  // Check if the current path is a protected API route
  const isProtectedApiRoute = protectedApiRoutes.some(route => 
    pathname.startsWith(route)
  )

  // For protected API routes, check for Authorization header
  if (isProtectedApiRoute) {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
    
    // Let the request continue - token validation will happen in the API route
    return NextResponse.next()
  }

  // For protected pages, check for user token in various possible locations
  if (isProtectedRoute) {
    // Check if user is authenticated by looking for token in cookies or headers
    const authCookie = request.cookies.get('tripai_token')
    const authHeader = request.headers.get('authorization')
    
    // In a client-side app, we can't easily check localStorage from middleware
    // So we'll let the page load and handle auth checks client-side
    // But we can check for server-side tokens if available
    
    if (!authCookie && !authHeader) {
      // Instead of blocking, let the page handle auth client-side
      // This is because localStorage tokens are only available client-side
      return NextResponse.next()
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (auth endpoints)
     * - api/health (health check endpoints)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api/auth|api/health|_next/static|_next/image|favicon.ico).*)',
  ],
}
