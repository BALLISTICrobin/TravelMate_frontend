export type GeoPoint = { lng: number; lat: number };

const GEOAPIFY_KEY = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || 'ca7a3406ddf741af8d6a49d9aa2835f5';

const cache = new Map<string, GeoPoint>();

export async function geocodePlace(query: string, signal?: AbortSignal): Promise<GeoPoint | null> {
  if (!query) return null;
  
  // Normalize common location names
  let normalizedQuery = query.toLowerCase().trim();
  if (normalizedQuery === 'usa' || normalizedQuery === 'america' || normalizedQuery === 'united states') {
    normalizedQuery = 'United States of America';
  }
  
  const key = normalizedQuery;
  if (cache.has(key)) {
    console.log('Geocode cache hit for:', query, '->', normalizedQuery);
    return cache.get(key)!;
  }

  console.log('Geocoding:', query, '->', normalizedQuery);
  try {
    const url = new URL('https://api.geoapify.com/v1/geocode/search');
    url.searchParams.set('text', normalizedQuery);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '1');
    url.searchParams.set('apiKey', GEOAPIFY_KEY);
    console.log('Geocode request URL:', url.toString());
    
    const res = await fetch(url.toString(), { signal });
    if (!res.ok) {
      console.error('Geocode HTTP error:', res.status, res.statusText);
      return null;
    }
    
    const data = (await res.json()) as { results?: Array<{ lon: number; lat: number }> };
    console.log('Geocode response for', normalizedQuery, ':', data);
    
    const first = data.results?.[0];
    if (!first) {
      console.warn('No geocode results for:', normalizedQuery);
      return null;
    }
    
    const point = { lng: first.lon, lat: first.lat };
    cache.set(key, point);
    console.log('Geocoded', normalizedQuery, 'to:', point);
    return point;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Geocode request aborted for:', query);
      return null;
    }
    console.error('Geocode error for', query, ':', error);
    return null;
  }
}
