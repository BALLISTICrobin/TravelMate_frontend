// Photobook API utilities

export interface PhotobookData {
  id: string
  title: string
  subtitle: string
  coverImage: string
  totalDays: number
  totalPhotos: number
  createdAt: string
  status: 'ready' | 'processing' | 'draft'
  tags?: string[]
  results: {
    [key: string]: string[]
  }
}

export interface PhotobookConfiguration {
  enable_blur_detection: boolean
  enable_similarity_removal: boolean
  enable_saliency_crop: boolean
}

export interface PhotobookConfigResponse {
  status: string
  message: string
  current_config: PhotobookConfiguration
}

export interface BackendPhotobook {
  id: number
  userId: string
  frontCoverUrl: string
  backCoverUrl: string
  createdAt: string
  updatedAt: string
  days: BackendDay[]
}

export interface BackendDay {
  id: number
  name: string
  description: string | null
  createdAt: string
  pages: BackendPage[]
}

export interface BackendPage {
  id: number
  pageUrl: string
  pageOrder: number
  createdAt: string
}

export interface PhotobookProcessRequest {
  days: {
    [key: string]: {
      description: string
      image_urls: string[]  // Backend expects underscore format
    }
  }
}

export interface PhotobookProcessResponse {
  status: 'success' | 'error'
  message: string
  results: {
    [key: string]: string[]
  }
  processingStats?: any
}

// Configuration API functions
export async function getPhotobookConfiguration(): Promise<PhotobookConfigResponse> {
  const response = await fetch('/api/photobook/config', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

export async function updatePhotobookConfiguration(config: PhotobookConfiguration): Promise<PhotobookConfigResponse> {
  const response = await fetch('/api/photobook/config', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config)
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// Fetch user photobooks from backend
export async function getUserPhotobooks(userId: string): Promise<BackendPhotobook[]> {
  if (!userId) {
    throw new Error('User ID is required to fetch photobooks')
  }
  
  const response = await fetch('/api/photobook/user', {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'X-User-ID': userId,
    },
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  
  // Ensure we always return an array, even if backend returns null/undefined
  return Array.isArray(data) ? data : []
}

// Convert backend photobook format to frontend format
export function convertBackendPhotobook(backendPhotobook: BackendPhotobook): PhotobookData {
  const results: { [key: string]: string[] } = {}
  
  // Add front and back cover
  results['Front Cover'] = [backendPhotobook.frontCoverUrl]
  results['Back Cover'] = [backendPhotobook.backCoverUrl]
  
  // Add day pages
  backendPhotobook.days.forEach(day => {
    results[day.name] = day.pages
      .sort((a, b) => a.pageOrder - b.pageOrder)
      .map(page => page.pageUrl)
  })

  // Calculate statistics
  const totalDays = backendPhotobook.days.length
  const totalPhotos = backendPhotobook.days.reduce((sum, day) => sum + day.pages.length, 0)

  // Format date properly
  const createdDate = new Date(backendPhotobook.createdAt).toISOString().split('T')[0]

  return {
    id: backendPhotobook.id.toString(),
    title: `Travel Photobook #${backendPhotobook.id}`,
    subtitle: `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'} Journey`,
    coverImage: backendPhotobook.frontCoverUrl,
    totalDays,
    totalPhotos,
    createdAt: createdDate,
    status: 'ready',
    tags: ['AI Generated'],
    results
  }
}

// Process photobook with backend API
export async function processPhotobook(data: PhotobookProcessRequest): Promise<PhotobookProcessResponse> {
  const response = await fetch('/api/photobook/process', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// Fetch photobook details
export async function getPhotobookDetails(id: string): Promise<PhotobookData> {
  const response = await fetch(`/api/photobook/${id}`)
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// Get all photobooks (for overview page)
export async function getAllPhotobooks(): Promise<PhotobookData[]> {
  // This would typically fetch from your database
  // For now, merge mock data with any locally stored photobooks
  const mock: PhotobookData[] = [
    {
      id: "pb_001",
      title: "European Adventure 2024",
      subtitle: "7 Days Through Paris, Rome & Barcelona",
      coverImage: "https://i.ibb.co/x8LTGWnY/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
      totalDays: 7,
      totalPhotos: 156,
      createdAt: "2024-08-10",
      status: "ready",
      tags: ["Europe", "Culture", "Adventure"],
      results: {}
    },
    {
      id: "pb_002", 
      title: "Mountain Escape",
      subtitle: "3 Days in the Swiss Alps",
      coverImage: "https://i.ibb.co/Mkts0K1s/fernando-alvarez-rodriguez-M7-Gdd-Pq-Jowg-unsplash.jpg",
      totalDays: 3,
      totalPhotos: 89,
      createdAt: "2024-08-05",
      status: "ready",
      tags: ["Mountains", "Nature", "Hiking"],
      results: {}
    },
    {
      id: "pb_003",
      title: "Beach Paradise",
      subtitle: "5 Days in Maldives",
      coverImage: "https://i.ibb.co/sJdcz9z7/hans-jurgen-mager-Fbdr6g-XJBVY-unsplash.jpg",
      totalDays: 5,
      totalPhotos: 234,
      createdAt: "2024-07-28",
      status: "ready",
      tags: ["Beach", "Tropical", "Relaxation"],
      results: {}
    }
  ]

  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem('photobooks')
      if (raw) {
        const local: PhotobookData[] = JSON.parse(raw)
        return [...local, ...mock]
      }
    }
  } catch (_) {
    // ignore localStorage errors
  }

  return mock
}

// Save/update photobook data
export async function savePhotobook(data: Partial<PhotobookData>): Promise<PhotobookData> {
  // This would typically save to your database
  // For now, just return the data
  return data as PhotobookData
}

// Local storage helpers (temporary storage until DB is added)
export function addLocalPhotobook(pb: PhotobookData) {
  try {
    if (typeof window === 'undefined') return
    const raw = window.localStorage.getItem('photobooks')
    const list: PhotobookData[] = raw ? JSON.parse(raw) : []
    // de-duplicate by id
    const existingIdx = list.findIndex(x => x.id === pb.id)
    if (existingIdx >= 0) {
      list[existingIdx] = pb
    } else {
      list.unshift(pb)
    }
    window.localStorage.setItem('photobooks', JSON.stringify(list))
  } catch (_) {
    // ignore
  }
}

export function getLocalPhotobooks(): PhotobookData[] {
  try {
    if (typeof window === 'undefined') return []
    const raw = window.localStorage.getItem('photobooks')
    return raw ? JSON.parse(raw) : []
  } catch (_) {
    return []
  }
}

export function getLocalPhotobookById(id: string): PhotobookData | null {
  const list = getLocalPhotobooks()
  return list.find(p => p.id === id) || null
}

export function clearLocalPhotobooks(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('photobooks')
    }
  } catch (_) {
    // ignore
  }
}
