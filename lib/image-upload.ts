// Utility functions for image upload and management

interface UploadResponse {
  success: boolean
  url?: string
  error?: string
}

// Upload image to ImgBB via our API route
export async function uploadToImgBB(file: File): Promise<UploadResponse> {
  try {
    // Get user token for authentication
    const user = JSON.parse(localStorage.getItem('tripai_user') || '{}')
    
    if (!user.token) {
      throw new Error('No authentication token found')
    }

    const formData = new FormData()
    formData.append('image', file)

    const response = await fetch('/api/upload-image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${user.token}`
      },
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `Upload failed: ${response.statusText}`)
    }

    const result = await response.json()
    
    if (result.success) {
      return {
        success: true,
        url: result.url
      }
    } else {
      throw new Error(result.error || 'Upload failed')
    }
  } catch (error) {
    console.error('ImgBB upload error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown upload error'
    }
  }
}

// Upload multiple images to ImgBB
export async function uploadMultipleToImgBB(files: File[]): Promise<{
  successful: string[]
  failed: { file: string, error: string }[]
}> {
  const successful: string[] = []
  const failed: { file: string, error: string }[] = []

  for (const file of files) {
    try {
      const result = await uploadToImgBB(file)
      if (result.success && result.url) {
        successful.push(result.url)
      } else {
        failed.push({
          file: file.name,
          error: result.error || 'Upload failed'
        })
      }
    } catch (error) {
      failed.push({
        file: file.name,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }

  return { successful, failed }
}

// Upload images and send to backend
export async function uploadImagesAndSendToBackend(
  files: File[], 
  userId: string, 
  title?: string, 
  description?: string
): Promise<{
  success: boolean
  uploadedImages?: any[]
  errors?: string[]
}> {
  try {
    // First upload to ImgBB
    const uploadResults = await uploadMultipleToImgBB(files)
    
    if (uploadResults.successful.length === 0) {
      return {
        success: false,
        errors: uploadResults.failed.map(f => f.error)
      }
    }

    // Then send URLs to backend
    const user = JSON.parse(localStorage.getItem('tripai_user') || '{}')
    
    if (!user.token) {
      throw new Error('No authentication token found')
    }

    const response = await fetch('/api/images', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        urls: uploadResults.successful,
        title: title || 'Uploaded Images',
        description: description || 'Images uploaded via image search'
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Backend upload failed')
    }

    const backendResult = await response.json()
    
    return {
      success: true,
      uploadedImages: backendResult,
      errors: uploadResults.failed.length > 0 ? 
        uploadResults.failed.map(f => `${f.file}: ${f.error}`) : undefined
    }
  } catch (error) {
    console.error('Upload and backend error:', error)
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Unknown error']
    }
  }
}
