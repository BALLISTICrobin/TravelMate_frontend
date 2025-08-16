import { NextRequest, NextResponse } from 'next/server'

function getPhotobookBaseUrl() {
  // Prefer server-side secret if present, else public, else default to Spring Boot port
  return (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081').replace(/\/$/, '')
}

// Helper to fetch with extended timeout
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 180000) {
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

function detectBackendType(base: string) {
  const hint = (process.env.PHOTOBOOK_BACKEND_TYPE || '').toLowerCase()
  if (hint === 'fastapi' || hint === 'spring') return hint
  return /:8000\b/.test(base) ? 'fastapi' : 'spring'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Received request body:', JSON.stringify(body, null, 2))
    
    // Normalize incoming request
    const normalized: { [key: string]: { description: string; urls: string[] } } = {}

    // Check if body has the expected structure
    if (body.days) {
      Object.entries(body.days).forEach(([dayKey, dayData]: [string, any]) => {
        const images = (dayData.image_urls || dayData.imageUrls || []).filter((u: any) => typeof u === 'string' && u)
        if (images.length > 0) {
          normalized[dayKey] = {
            description: dayData.description || `Day ${dayKey.replace('day', '')} of our journey`,
            urls: images
          }
        }
      })
    }

    if (Object.keys(normalized).length === 0) {
      return NextResponse.json({ error: 'No valid days with images provided' }, { status: 400 })
    }
    
    // Build payload and endpoint according to backend
    const base = getPhotobookBaseUrl()
    const backend = detectBackendType(base)
    const endpoint = backend === 'fastapi' ? `${base}/api/photobook/process` : `${base}/api/photobook/process`

    const transformedBody: any = { days: {} }
    for (const [k, v] of Object.entries(normalized)) {
      transformedBody.days[k] = backend === 'fastapi'
        ? { description: v.description, image_urls: v.urls }
        : { description: v.description, imageUrls: v.urls }
    }

    console.log('Transformed request body:', JSON.stringify(transformedBody, null, 2))
    console.log('Sending request to endpoint:', endpoint)

    // Use extended timeout (3 minutes) since photobook processing can take time
    // Create clean headers object
    const requestHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }

    const photobookResponse = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify(transformedBody)
    })

    console.log('Backend response status:', photobookResponse.status)

    if (!photobookResponse.ok) {
      const errorText = await photobookResponse.text().catch(e => `Error reading response: ${e.message}`)
      console.error('Backend error response:', errorText)
      throw new Error(`Photobook service error: ${photobookResponse.status} - ${errorText}`)
    }

    try {
      const result = await photobookResponse.json()
      console.log('Backend response:', result)
      
      // Validate that the result has the expected structure
      if (!result || !result.results || typeof result.results !== 'object') {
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
    return NextResponse.json(
      { 
        error: 'Failed to process photobook',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}