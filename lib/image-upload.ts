// Utility functions for image upload and management

interface UploadResponse {
  success: boolean
  url?: string
  error?: string
}

// Upload image to ImgBB via our API route
export async function uploadToImgBB(file: File): Promise<UploadResponse> {
  try {
    const formData = new FormData()
    formData.append('image', file)

    const response = await fetch('/api/upload-image', {
      method: 'POST',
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

    // Then send URLs to backend using the new uploadImages function
    const { uploadImages } = await import('./image-service')
    
    const backendResult = await uploadImages(
      userId,
      uploadResults.successful,
      title || 'Uploaded Images',
      description || 'Images uploaded via image search'
    )
    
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
