import { NextRequest, NextResponse } from 'next/server';

const EXTERNAL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';

// Timeout Configuration
const DEFAULT_TIMEOUT_MS = 600000; // 10 minutes

// Ensure Node runtime and no caching
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

// Helper function to fetch with timeout
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const finalOptions: RequestInit = {
    ...options,
    signal: controller.signal,
  };

  try {
    const response = await fetch(url, finalOptions);
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid JSON', details: String(e) }, { status: 400 });
  }

  console.log('Request payload:', JSON.stringify(body, null, 2));

  // Get authorization header for backend authentication
  const authHeader = req.headers.get('authorization');
  const headers: HeadersInit = { 
    'Content-Type': 'application/json' 
  };

  // Include auth header if present
  if (authHeader && authHeader.startsWith('Bearer ')) {
    headers.Authorization = authHeader;
  }

  // Attempt backend fetch
  try {
    console.log('Fetching from backend:', `${EXTERNAL_BASE}/api/conversational-agent/travel`);
    const res = await fetchWithTimeout(`${EXTERNAL_BASE}/api/conversational-agent/travel`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: body.message }),
      cache: 'no-store'
    }, DEFAULT_TIMEOUT_MS); // 10 minutes timeout

    if (res.ok) {
      const data = await res.json();
      console.log('✅ Backend response OK:', data);
      
      // The backend returns a nested response object, extract it
      const response = data.response || data;
      
      // Return the properly formatted response for the frontend
      return NextResponse.json({
        message: response.message,
        Requirement_options: response.Requirement_options,
        intent: response.intent,
        sessionId: response.sessionId || body.sessionId || Date.now().toString(),
        timestamp: response.timestamp || new Date().toISOString(),
        itinerary: response.itinerary
      });
    }

    console.log('❌ Backend responded with non-OK status:', res.status, res.statusText);
    
    // Try to get error details from response
    let errorDetails = 'Unknown error';
    try {
      const errorData = await res.text();
      errorDetails = errorData;
      console.log('Backend error details:', errorDetails);
    } catch (e) {
      console.log('Could not parse error response');
    }
    
    // Return a fallback response
    return NextResponse.json({
      message: "I'm sorry, the travel planning service is temporarily unavailable. Please try again later.",
      sessionId: body.sessionId || Date.now().toString(),
      timestamp: new Date().toISOString(),
      intent: "ERROR",
      error: errorDetails
    });

  } catch (error) {
    console.log('❌ Error fetching from backend:', error);
    console.log('Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    // Handle timeout specifically
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json({
        message: "I'm still working on your travel plan. The request is taking longer than expected, but your backend is processing it. Please check back in a moment or try again.",
        sessionId: body.sessionId || Date.now().toString(),
        timestamp: new Date().toISOString(),
        intent: "TIMEOUT",
        error: "Request timed out after 10 minutes"
      });
    }
    
    // Return a fallback response
    return NextResponse.json({
      message: "I'm sorry, I'm having trouble connecting to the travel planning service. Please try again later.",
      sessionId: body.sessionId || Date.now().toString(),
      timestamp: new Date().toISOString(),
      intent: "ERROR",
      error: error instanceof Error ? error.message : String(error)
    });
  }
}
