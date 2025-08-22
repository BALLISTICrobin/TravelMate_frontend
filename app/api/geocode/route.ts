import { NextRequest, NextResponse } from 'next/server'

// Simple proxy to Nominatim for autocomplete. Note: unauthenticated, rate-limited.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim()
  if (!q) return NextResponse.json({ results: [] })

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&addressdetails=1&limit=5`
    const res = await fetch(url, { headers: { 'User-Agent': 'Trip.AI Demo' } })
    if (!res.ok) return NextResponse.json({ results: [] }, { status: res.status })
    const data = await res.json()
    const results = (data || []).map((d: any) => ({
      label: d.display_name as string,
      lat: parseFloat(d.lat as string),
      lon: parseFloat(d.lon as string),
    }))
    return NextResponse.json({ results })
  } catch (e: any) {
    return NextResponse.json({ results: [], error: e?.message }, { status: 500 })
  }
}
