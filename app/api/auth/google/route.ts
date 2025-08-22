import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, email, name, picture, given_name, family_name, idToken } = body

    // Prepare user data for backend (matching expected format)
    const userData = {
      googleId: id,
      email,
      name,
      firstName: given_name,
      lastName: family_name,
      profilePicture: picture,
      idToken
    }

    console.log('Sending user data to backend:', userData)

    // Send to Spring Boot backend
    const backendResponse = await fetch(`${BACKEND_URL}/api/auth/google`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    })

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text()
      console.error('Backend error:', errorText)
      return NextResponse.json(
        { error: 'Backend authentication failed', details: errorText },
        { status: backendResponse.status }
      )
    }

    const backendData = await backendResponse.json()
    console.log('Backend response:', backendData)

    // Extract JWT token from backend response if present
    // Backend returns user data, and login endpoint provides token
    let finalResponse = backendData

    // If we got user data but no token, try to login to get token
    if (backendData && !backendData.token && backendData.email) {
      try {
        const loginResponse = await fetch(`${BACKEND_URL}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: backendData.email,
            name: backendData.name,
            googleId: backendData.googleId
          }),
        })

        if (loginResponse.ok) {
          const loginData = await loginResponse.json()
          finalResponse = { ...backendData, ...loginData }
        }
      } catch (loginError) {
        console.warn('Login after Google auth failed:', loginError)
      }
    }

    return NextResponse.json({
      success: true,
      ...finalResponse,
      message: 'User authenticated successfully'
    })

  } catch (error) {
    console.error('Auth API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}