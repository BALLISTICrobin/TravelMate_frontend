import { NextRequest, NextResponse } from 'next/server'

function getPhotobookBaseUrl() {
  // Prefer server-only env if present, else public, else default to Spring Boot port
  const base = process.env.PHOTOBOOK_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'
  return base.replace(/\/$/, '')
}

// Helper to fetch with extended timeout
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 600000) { // 10 minutes
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const finalOptions: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
    signal: controller.signal,
  };

  try {
    const response = await fetch(url, finalOptions);
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Retry wrapper for transient errors (502/503/504/522/524) and network failures
async function fetchWithRetries(
  url: string,
  options: RequestInit,
  {
    attemptCount = 2, // Reduce attempts since each takes very long
    initialBackoffMs = 5000,
    timeoutPerAttemptMs = 600000, // 10 minutes per attempt
  }: { attemptCount?: number; initialBackoffMs?: number; timeoutPerAttemptMs?: number } = {}
) {
  let lastError: any
  let lastResponse: Response | undefined
  for (let attempt = 1; attempt <= attemptCount; attempt++) {
    try {
      const res = await fetchWithTimeout(url, options, timeoutPerAttemptMs)
      // Retry on transient upstream/proxy errors
      if ([502, 503, 504, 522, 524].includes(res.status)) {
        lastResponse = res
        lastError = new Error(`Upstream transient error ${res.status}`)
      } else {
        return res
      }
    } catch (err: any) {
      // AbortError / network errors -> retry
      lastError = err
    }

    if (attempt < attemptCount) {
      const backoff = initialBackoffMs * Math.pow(1.5, attempt - 1)
      console.warn(`Photobook fetch attempt ${attempt} failed. Retrying in ${Math.round(backoff)}ms...`, lastError?.message || lastError)
      await sleep(backoff)
    }
  }
  // After all attempts, if we have a response (e.g., repeated 5xx), return it for caller to handle
  if (lastResponse) return lastResponse
  // Else throw last error
  throw (lastError instanceof Error ? lastError : new Error(String(lastError)))
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get user ID from header
    const userId = request.headers.get('X-User-ID')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required. Please sign in to create a photobook.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    console.log('Received request body:', JSON.stringify(body, null, 2))
    
    // Normalize incoming request to match backend expected format
    const normalized: { [key: string]: { description: string; image_urls: string[] } } = {}

    // Check if body has the expected structure
    if (body.days) {
      Object.entries(body.days).forEach(([dayKey, dayData]: [string, any]) => {
        const images = (dayData.image_urls || dayData.imageUrls || []).filter((u: any) => typeof u === 'string' && u)
        if (images.length > 0) {
          normalized[dayKey] = {
            description: dayData.description || `Day ${dayKey.replace('day', '')} of our journey`,
            image_urls: images  // Backend expects 'image_urls' field (with underscore)
          }
        }
      })
    }

    if (Object.keys(normalized).length === 0) {
      return NextResponse.json({ error: 'No valid days with images provided' }, { status: 400 })
    }
    
    // Build payload according to Spring Boot backend API
    const base = getPhotobookBaseUrl()
    const endpoint = `${base}/api/photobook/process`

    const transformedBody = { days: normalized }

    console.log('Transformed request body:', JSON.stringify(transformedBody, null, 2))
    console.log('Sending request to endpoint:', endpoint)

    // Create clean headers object with authentication and user ID
    const requestHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-User-ID': userId,
      'Authorization': authHeader
    }

    const photobookResponse = await fetchWithRetries(endpoint, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify(transformedBody)
    }, { attemptCount: 2, initialBackoffMs: 5000, timeoutPerAttemptMs: 600000 }) // 10 minutes timeout

    console.log('Backend response status:', photobookResponse.status)

    if (!photobookResponse.ok) {
      // Try to read JSON error first, fallback to text
      let errorText = ''
      try {
        const asJson = await photobookResponse.clone().json()
        errorText = typeof asJson === 'string' ? asJson : JSON.stringify(asJson)
      } catch {
        errorText = await photobookResponse.text().catch(e => `Error reading response: ${e.message}`)
      }
      console.error('Backend error response:', errorText)
      // Bubble up status-specific errors so client gets the right code
      return NextResponse.json(
        { error: 'Photobook service error', status: photobookResponse.status, details: (errorText || '').slice(0, 2000) },
        { status: photobookResponse.status }
      )
    }

    try {
      const result = await photobookResponse.json()
      console.log('Backend response:', result)
      
      // Validate that the result has the expected structure
      if (!result || typeof result !== 'object') {
        throw new Error('Invalid response format from photobook service')
      }
      
      return NextResponse.json(result)
    } catch (error) {
      console.error('Error parsing JSON response:', error)
      const rawText = await photobookResponse.text().catch(() => 'Unable to read response body')
      console.log('Raw response text:', rawText.substring(0, 1000)) // Log first 1000 chars
      throw new Error(`Failed to parse photobook service response: ${error instanceof Error ? error.message : String(error)}`)
    }
  } catch (error) {
    console.error('Error processing photobook:', error)
    
    // Provide specific error messages for common issues
    let errorMessage = 'Failed to process photobook'
    let statusCode = 500
    
    if (error instanceof Error) {
      if (error.name === 'AbortError' || error.message.includes('aborted')) {
        errorMessage = 'Photobook processing timeout - The AI processing is taking longer than expected. Please try again with fewer images or check if the backend service is running properly.'
        statusCode = 408 // Request Timeout
      } else if (error.message.includes('fetch')) {
        errorMessage = 'Unable to connect to photobook service. Please ensure the backend is running on http://localhost:8081'
        statusCode = 503 // Service Unavailable
      } else {
        errorMessage = error.message
      }
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: statusCode }
    )
  }
}