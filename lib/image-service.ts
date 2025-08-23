// Service for fetching and managing user images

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
    const user = JSON.parse(localStorage.getItem('tripai_user') || '{}')
    
    if (!user.token) {
      throw new Error('No authentication token found')
    }

    const response = await fetch(`/api/images?userId=${encodeURIComponent(userId)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication expired. Please log in again.')
      }
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to fetch images')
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
    const user = JSON.parse(localStorage.getItem('tripai_user') || '{}')
    
    if (!user.token) {
      throw new Error('No authentication token found')
    }

    const response = await fetch('/api/search/text', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        query,
        limit
      })
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication expired. Please log in again.')
      }
      const errorData = await response.json()
      throw new Error(errorData.error || 'Search failed')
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
    const user = JSON.parse(localStorage.getItem('tripai_user') || '{}')
    
    if (!user.token) {
      throw new Error('No authentication token found')
    }

    const response = await fetch('/api/search/image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        url: imageUrl,
        limit
      })
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication expired. Please log in again.')
      }
      const errorData = await response.json()
      throw new Error(errorData.error || 'Image search failed')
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
    const user = JSON.parse(localStorage.getItem('tripai_user') || '{}')
    
    if (!user.token) {
      throw new Error('No authentication token found')
    }

    const response = await fetch('/api/search/mixed', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        query,
        url: imageUrl,
        textWeight,
        imageWeight,
        limit
      })
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication expired. Please log in again.')
      }
      const errorData = await response.json()
      throw new Error(errorData.error || 'Mixed search failed')
    }

    return await response.json()
  } catch (error) {
    console.error('Error in mixed search:', error)
    throw error
  }
}
