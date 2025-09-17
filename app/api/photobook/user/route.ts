import { NextRequest, NextResponse } from 'next/server'

function getPhotobookBaseUrl() {
  const base = process.env.PHOTOBOOK_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'
  return base.replace(/\/$/, '')
}

export async function GET(request: NextRequest) {
  try {
    // Get user ID from header (X-User-ID as shown in your backend examples)
    const userId = request.headers.get('X-User-ID')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required. Please sign in to view your photobooks.' },
        { status: 401 }
      )
    }

    const base = getPhotobookBaseUrl()
    const endpoint = `${base}/api/photobook/user`

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'X-User-ID': userId,
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch user photobooks' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching user photobooks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user photobooks' },
      { status: 500 }
    )
  }
}
