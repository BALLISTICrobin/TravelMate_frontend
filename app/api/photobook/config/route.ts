import { NextRequest, NextResponse } from 'next/server'

function getPhotobookBaseUrl() {
  const base = process.env.PHOTOBOOK_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'
  return base.replace(/\/$/, '')
}

export async function GET(request: NextRequest) {
  try {
    const base = getPhotobookBaseUrl()
    const endpoint = `${base}/api/photobook/config`

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch configuration' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching photobook configuration:', error)
    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const base = getPhotobookBaseUrl()
    const endpoint = `${base}/api/photobook/config`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to update configuration' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error updating photobook configuration:', error)
    return NextResponse.json(
      { error: 'Failed to update configuration' },
      { status: 500 }
    )
  }
}
