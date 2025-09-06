import { NextRequest, NextResponse } from 'next/server';

const EXTERNAL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';

// Ensure Node runtime and no caching
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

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
    const res = await fetch(`${EXTERNAL_BASE}/api/conversational-agent/travel`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: body.message }),
      cache: 'no-store'
    });

    if (res.ok) {
      const data = await res.text();
      const contentType = res.headers.get('content-type') || 'application/json';
      console.log('✅ Backend response OK');
      return new NextResponse(data, {
        status: res.status,
        headers: { 'content-type': contentType }
      });
    }

    console.log('❌ Backend responded with non-OK status:', res.status, res.statusText);
    
    // Return a fallback response
    return NextResponse.json({
      message: "I'm sorry, the travel planning service is temporarily unavailable. Please try again later.",
      sessionId: body.sessionId || Date.now().toString(),
      timestamp: new Date().toISOString(),
      intent: "ERROR"
    });

  } catch (error) {
    console.log('❌ Error fetching from backend:', error);
    
    // Return a fallback response
    return NextResponse.json({
      message: "I'm sorry, I'm having trouble connecting to the travel planning service. Please try again later.",
      sessionId: body.sessionId || Date.now().toString(),
      timestamp: new Date().toISOString(),
      intent: "ERROR"
    });
  }
}
