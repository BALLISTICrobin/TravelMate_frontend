import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'

export async function GET(req: NextRequest) {
  try {
    // Send to Spring Boot backend
    const backendResponse = await fetch(`${BACKEND_URL}/api/photobook/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text()
      console.error('Backend photobook health error:', errorText)
      return NextResponse.json(
        { 
          status: 'unhealthy',
          message: 'Photobook service is unavailable',
          details: errorText 
        },
        { status: backendResponse.status }
      )
    }

    const healthData = await backendResponse.json()
    return NextResponse.json(healthData)

  } catch (error) {
    console.error('Photobook health check error:', error)
    return NextResponse.json(
      { 
        status: 'unhealthy',
        message: 'Failed to connect to photobook service',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 503 }
    )
  }
}
