import { NextRequest, NextResponse } from 'next/server';

const EXTERNAL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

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

// Mock data for demonstration when backend is unavailable
const createMockItinerary = (body: any) => {
  const startDateStr = body.startDate || new Date().toISOString().slice(0, 10);
  const duration = Number(body.durationDays) || 7;
  const start = new Date(startDateStr + 'T00:00:00');
  const end = new Date(start);
  end.setDate(start.getDate() + Math.max(duration - 1, 0));
  const endDateStr = end.toISOString().slice(0, 10);

  return ({
  overview: {
    destination: body.destination || "Japan",
    duration_days: body.durationDays || 7,
    people_count: body.peopleCount || 2,
    summary: "Experience the perfect blend of traditional culture and modern innovation in Japan. This 7-day itinerary takes you through Tokyo's bustling streets, Kyoto's serene temples, and Osaka's culinary delights.",
    start_date: startDateStr,
    end_date: endDateStr,
    image_urls: [
      "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1528164344705-47542687000d?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1542640244-7e672d6cef4e?w=400&h=300&fit=crop"
    ]
  },
  days: [
    {
      day_number: 1,
      title: "Arrival in Tokyo",
      date: "2025-08-15",
      description: "Arrive in Tokyo and explore the vibrant Shibuya district",
      items: [
        {
          type: "accommodation",
          name: "Hotel Gracery Shinjuku",
          description: "Modern hotel in the heart of Shinjuku with excellent access to transportation",
          image_url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
          booking_link: "https://booking.com",
          rating: 4.5,
          price_per_night: "$150-200",
          reviews_count: 1250
        },
        {
          type: "attraction",
          name: "Shibuya Crossing",
          description: "Experience the world's busiest pedestrian crossing",
          image_url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=300&fit=crop",
          rating: 4.8
        },
        {
          type: "restaurant",
          name: "Sushi Jiro",
          description: "World-renowned sushi restaurant",
          image_url: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop",
          rating: 4.9
        }
      ]
    },
    {
      day_number: 2,
      title: "Tokyo Cultural Sites",
      date: "2025-08-16",
      description: "Visit traditional temples and modern attractions",
      items: [
        {
          type: "attraction",
          name: "Senso-ji Temple",
          description: "Tokyo's oldest temple in historic Asakusa",
          image_url: "https://images.unsplash.com/photo-1528164344705-47542687000d?w=400&h=300&fit=crop",
          rating: 4.7
        },
        {
          type: "attraction",
          name: "Tokyo Skytree",
          description: "Iconic tower with panoramic city views",
          image_url: "https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400&h=300&fit=crop",
          rating: 4.6
        }
      ]
    }
  ]
  });
};

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid JSON', details: String(e) }, { status: 400 });
  }
  // Ensure there's a start date
  const startDate = body.startDate || new Date().toISOString().slice(0, 10);
  const payload = { ...body, startDate, start_date: startDate };
  console.log('Request payload:', JSON.stringify(payload, null, 2));
  // Attempt backend fetch
  try {
    console.log('Fetching itinerary from backend:', `${EXTERNAL_BASE}/api/ai/itinerary`);
    const res = await fetchWithTimeout(`${EXTERNAL_BASE}/api/ai/itinerary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store'
    }, DEFAULT_TIMEOUT_MS); // 10 minutes timeout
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
  } catch (error) {
    console.log('❌ Error fetching from backend:', error);
    
    // Handle timeout specifically
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Request timed out after 10 minutes');
      // Still return mock data for timeout, but could return timeout message
      const mockData = createMockItinerary(payload);
      return NextResponse.json({
        ...mockData,
        _note: "Backend request timed out, serving mock data"
      });
    }
  }
  // Fallback to mock data
  console.log('Using mock itinerary data');
  const mockData = createMockItinerary(payload);
  return NextResponse.json(mockData);
}
