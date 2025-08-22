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
    const { userId, query, limit = 10 } = body

    if (!userId || !query) {
      return NextResponse.json(
        { error: 'userId and query are required' },
        { status: 400 }
      )
    }

    const searchData = { userId, query, limit }

    console.log('Text search request:', searchData)

    // Send to Spring Boot backend
    const backendResponse = await fetch(`${BACKEND_URL}/api/search/text`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(searchData),
    })

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text()
      console.error('Backend text search error:', errorText)
      return NextResponse.json(
        { error: 'Text search failed', details: errorText },
        { status: backendResponse.status }
      )
    }

    const searchResults = await backendResponse.json()
    return NextResponse.json(searchResults)

  } catch (error) {
    console.error('Text search API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
