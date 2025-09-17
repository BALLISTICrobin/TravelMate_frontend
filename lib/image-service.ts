// Service for fetching and managing user images

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';

export interface UserImage {
  id: string
  userId: string
  url: string
  title: string
  description: string
  createdAt: string
  score?: number
}

export interface SearchResult {
  images: UserImage[]
  totalResults: number
  query: string
  executionTimeMs: number
}

// Fetch user's images from backend
export async function fetchUserImages(userId: string): Promise<UserImage[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/images/user/${encodeURIComponent(userId)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(errorData || 'Failed to fetch images')
    }

    const images = await response.json()
    return Array.isArray(images) ? images : []
  } catch (error) {
    console.error('Error fetching user images:', error)
    throw error
  }
}

// Search images by text
export async function searchImagesByText(
  userId: string, 
  query: string, 
  limit: number = 10
): Promise<SearchResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/search/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        query,
        limit
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(errorData || 'Search failed')
    }

    return await response.json()
  } catch (error) {
    console.error('Error searching images by text:', error)
    throw error
  }
}

// Search images by image URL
export async function searchImagesByImage(
  userId: string, 
  imageUrl: string, 
  limit: number = 10
): Promise<SearchResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/search/image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        url: imageUrl,
        limit
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(errorData || 'Image search failed')
    }

    return await response.json()
  } catch (error) {
    console.error('Error searching images by image:', error)
    throw error
  }
}

// Mixed search (text + image)
export async function searchImagesMixed(
  userId: string, 
  query: string, 
  imageUrl: string,
  textWeight: number = 0.6,
  imageWeight: number = 0.4,
  limit: number = 10
): Promise<SearchResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/search/mixed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        query,
        url: imageUrl,
        textWeight,
        imageWeight,
        limit,
        valid: true
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(errorData || 'Mixed search failed')
    }

    return await response.json()
  } catch (error) {
    console.error('Error in mixed search:', error)
    throw error
  }
}

// Upload images to backend
export async function uploadImages(
  userId: string,
  urls: string[],
  title: string,
  description: string
): Promise<UserImage[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/images`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        urls,
        title,
        description
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(errorData || 'Failed to upload images')
    }

    return await response.json()
  } catch (error) {
    console.error('Error uploading images:', error)
    throw error
  }
}