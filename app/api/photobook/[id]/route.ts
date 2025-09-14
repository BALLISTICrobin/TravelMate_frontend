import { NextRequest, NextResponse } from 'next/server'

function getPhotobookBaseUrl() {
  const base = process.env.PHOTOBOOK_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'
  return base.replace(/\/$/, '')
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const photobookId = params.id
    
    // Try to fetch from backend first
    try {
      const userId = request.headers.get('X-User-ID') || '1'
      const base = getPhotobookBaseUrl()
      const endpoint = `${base}/api/photobook/${photobookId}`

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'X-User-ID': userId,
        },
      })

      if (response.ok) {
        const backendData = await response.json()
        
        // Convert backend format to frontend format
        const results: { [key: string]: string[] } = {}
        
        // Add front and back cover
        results['Front Cover'] = [backendData.frontCoverUrl]
        results['Back Cover'] = [backendData.backCoverUrl]
        
        // Add day pages
        backendData.days.forEach((day: any) => {
          results[day.name] = day.pages
            .sort((a: any, b: any) => a.pageOrder - b.pageOrder)
            .map((page: any) => page.pageUrl)
        })

        // Calculate statistics
        const totalDays = backendData.days.length
        const totalPhotos = backendData.days.reduce((sum: number, day: any) => sum + day.pages.length, 0)

        const frontendFormat = {
          id: backendData.id.toString(),
          title: `Photobook ${backendData.id}`,
          subtitle: `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'} Journey`,
          coverImage: backendData.frontCoverUrl,
          totalDays,
          totalPhotos,
          createdAt: backendData.createdAt,
          status: 'ready',
          tags: ['AI Generated'],
          results
        }
        
        return NextResponse.json(frontendFormat)
      }
    } catch (backendError) {
      console.error('Backend fetch failed:', backendError)
      // Continue to fallback
    }
    
    // Fallback to mock data for development
    const mockPhotobookDetails: { [key: string]: any } = {
      "pb_001": {
        id: "pb_001",
        title: "European Adventure 2024",
        subtitle: "7 Days Through Paris, Rome & Barcelona",
        coverImage: "https://i.ibb.co/x8LTGWnY/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
        totalDays: 7,
        totalPhotos: 156,
        createdAt: "2024-08-10",
        status: "ready",
        results: {
          "Front Cover": ["https://i.ibb.co/wNZ6brjB/photobook-front-cover.jpg"],
          "day1": [
            "https://i.ibb.co/nNkZ46vR/day1-description.jpg",
            "https://i.ibb.co/HTXktbMg/day1-cluster-0-collage.jpg",
            "https://i.ibb.co/YTfRgLkn/day1-cluster-1-single.jpg"
          ],
          "day2": [
            "https://i.ibb.co/nMc3QL4M/day2-description.jpg", 
            "https://i.ibb.co/DDQk26cP/day2-cluster-0-collage.jpg",
            "https://i.ibb.co/4nQ59B59/day2-cluster-1-single.jpg"
          ],
          "Back Cover": ["https://i.ibb.co/YFF7qvWP/photobook-back-cover.jpg"]
        }
      },
      "pb_002": {
        id: "pb_002",
        title: "Mountain Escape",
        subtitle: "3 Days in the Swiss Alps",
        coverImage: "https://i.ibb.co/Mkts0K1s/fernando-alvarez-rodriguez-M7-Gdd-Pq-Jowg-unsplash.jpg",
        totalDays: 3,
        totalPhotos: 89,
        createdAt: "2024-08-05",
        status: "ready",
        results: {
          "day1": [
            "https://i.ibb.co/Mkts0K1s/fernando-alvarez-rodriguez-M7-Gdd-Pq-Jowg-unsplash.jpg",
            "https://i.ibb.co/wFzHfbg9/francesca-saraco-d-S27-XGg-Ry-Q-unsplash.jpg"
          ],
          "day2": [
            "https://i.ibb.co/2YPpnQjg/jonathan-gallegos-v-A2q0-Nro-U-unsplash.jpg",
            "https://i.ibb.co/YFX706Tq/paul-green-5l-Rx-NLHf-ZOY-unsplash.jpg"
          ]
        }
      }
    }

    const photobook = mockPhotobookDetails[photobookId]
    
    if (!photobook) {
      return NextResponse.json(
        { error: 'Photobook not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(photobook)
  } catch (error) {
    console.error('Error fetching photobook:', error)
    return NextResponse.json(
      { error: 'Failed to fetch photobook' },
      { status: 500 }
    )
  }
}
