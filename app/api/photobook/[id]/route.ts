import { NextRequest, NextResponse } from 'next/server'

// This would typically fetch from your database
// For now, we'll use mock data that matches the backend response format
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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const photobookId = params.id
    
    // In a real app, you would fetch from your database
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
