import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, email, name, picture, given_name, family_name, idToken } = body

    // Prepare user data for backend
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

    return NextResponse.json({
      success: true,
      user: backendData,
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