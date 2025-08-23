import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    
    // Forward logout request to backend if auth header is present
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        await fetch(`${BACKEND_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/json',
          },
        })
      } catch (error) {
        console.warn('Backend logout failed, but continuing with local logout:', error)
      }
    }

    // Always return success for logout (client-side token removal)
    return NextResponse.json({ message: 'Logged out successfully' })

  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
