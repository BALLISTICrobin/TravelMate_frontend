import { NextRequest, NextResponse } from 'next/server'

function getPhotobookBaseUrl() {
  // Prefer server-only env if present, else public, else default to Spring Boot port
  const base = process.env.PHOTOBOOK_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'
  return base.replace(/\/$/, '')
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

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Retry wrapper for transient errors (502/503/504/522/524) and network failures
async function fetchWithRetries(
  url: string,
  options: RequestInit,
  {
    attemptCount = 3,
    initialBackoffMs = 3000,
    timeoutPerAttemptMs = 180000,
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

  const photobookResponse = await fetchWithRetries(endpoint, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify(transformedBody)
  }, { attemptCount: 3, initialBackoffMs: 3000, timeoutPerAttemptMs: 180000 })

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