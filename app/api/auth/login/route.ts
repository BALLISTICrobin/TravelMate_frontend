import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, name, googleId } = body

    if (!email || !name) {
      return NextResponse.json(
        { error: 'Email and name are required' },
        { status: 400 }
      )
    }

    const loginData = {
      email,
      name,
      ...(googleId && { googleId })
    }

    console.log('Sending login data to backend:', loginData)

    // Send to Spring Boot backend
    const backendResponse = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(loginData),
    })

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text()
      console.error('Backend login error:', errorText)
      return NextResponse.json(
        { error: 'Backend login failed', details: errorText },
        { status: backendResponse.status }
      )
    }

    const backendData = await backendResponse.json()
    console.log('Backend login response:', backendData)

    return NextResponse.json({
      success: true,
      ...backendData,
      message: 'User logged in successfully'
    })

  } catch (error) {
    console.error('Login API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
