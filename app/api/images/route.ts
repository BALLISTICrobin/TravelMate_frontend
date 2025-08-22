import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { userId, urls, title, description } = body

    if (!userId || !urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: 'userId and urls array are required' },
        { status: 400 }
      )
    }

    const uploadData = {
      userId,
      urls,
      title: title || '',
      description: description || ''
    }

    console.log('Uploading images to backend:', uploadData)

    // Send to Spring Boot backend
    const backendResponse = await fetch(`${BACKEND_URL}/api/images`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(uploadData),
    })

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text()
      console.error('Backend image upload error:', errorText)
      return NextResponse.json(
        { error: 'Image upload failed', details: errorText },
        { status: backendResponse.status }
      )
    }

    const imageData = await backendResponse.json()
    console.log('Backend image upload response:', imageData)

    return NextResponse.json(imageData)

  } catch (error) {
    console.error('Image upload API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId parameter is required' },
        { status: 400 }
      )
    }

    console.log('Fetching images for user:', userId)

    // Send to Spring Boot backend
    const backendResponse = await fetch(`${BACKEND_URL}/api/images/user/${userId}`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
    })

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text()
      console.error('Backend get images error:', errorText)
      return NextResponse.json(
        { error: 'Failed to fetch images', details: errorText },
        { status: backendResponse.status }
      )
    }

    const images = await backendResponse.json()
    return NextResponse.json(images)

  } catch (error) {
    console.error('Get images API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
