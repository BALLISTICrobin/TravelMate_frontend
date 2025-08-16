// Utility functions for photobook processing

export interface PhotobookResults {
  [key: string]: string[]
}

export interface PhotobookMetadata {
  title: string
  subtitle: string
  totalDays: number
  totalPhotos: number
}

// Generate descriptive prompts for cover generation
export function generateCoverPrompts(metadata: PhotobookMetadata): {
  frontPrompt: string
  backPrompt: string
} {
  const { title, subtitle, totalDays } = metadata

  // Enhanced front cover prompt
  const frontPrompt = [
    title,
    subtitle,
    `${totalDays} day adventure`,
    'travel memories',
    'beautiful photography',
    'professional book cover'
  ].join(' ')

  // Enhanced back cover prompt  
  const backPrompt = [
    'Thank you for joining our journey',
    title,
    'travel memories completed',
    'gratitude and reflection',
    'beautiful ending'
  ].join(' ')

  return { frontPrompt, backPrompt }
}

// Extract themes from photobook results for better prompts
export function extractThemesFromResults(results: PhotobookResults): string[] {
  const themes: string[] = []
  
  // Analyze image URLs for themes
  const allUrls = Object.values(results).flat()
  
  // Common travel themes to detect
  const themeKeywords = {
    beach: ['beach', 'ocean', 'tropical', 'sand', 'wave'],
    mountain: ['mountain', 'hiking', 'peak', 'alpine', 'summit'],
    city: ['city', 'urban', 'architecture', 'building', 'street'],
    nature: ['forest', 'tree', 'wildlife', 'landscape', 'scenic'],
    culture: ['temple', 'church', 'museum', 'historic', 'cultural'],
    food: ['food', 'restaurant', 'cuisine', 'dining', 'meal']
  }

  // Check URLs and add detected themes
  Object.entries(themeKeywords).forEach(([theme, keywords]) => {
    const hasTheme = allUrls.some(url => 
      keywords.some(keyword => 
        url.toLowerCase().includes(keyword)
      )
    )
    if (hasTheme) {
      themes.push(theme)
    }
  })

  return themes.length > 0 ? themes : ['travel', 'adventure', 'memories']
}

// Generate enhanced prompts using themes
export function generateEnhancedCoverPrompts(
  metadata: PhotobookMetadata, 
  results: PhotobookResults
): {
  frontPrompt: string
  backPrompt: string
} {
  const themes = extractThemesFromResults(results)
  const themeText = themes.join(' and ')
  
  const frontPrompt = `${metadata.title} ${metadata.subtitle} featuring ${themeText} photography from ${metadata.totalDays} days of exploration, travel photobook cover design`
  
  const backPrompt = `Beautiful conclusion to ${metadata.title} journey, ${themeText} adventure memories, thank you message, travel photobook back cover`

  return { frontPrompt, backPrompt }
}

// Validate image URLs
export function validateImageUrl(url: string): boolean {
  try {
    new URL(url)
    return !url.includes('placeholder') && !url.includes('via.placeholder')
  } catch {
    return false
  }
}

// Get high-quality images from results
export function getHighQualityImages(results: PhotobookResults): string[] {
  return Object.values(results)
    .flat()
    .filter(validateImageUrl)
    .slice(0, 20) // Limit for performance
}

// Generate page structure for flipbook
export function generateFlipbookPages(results: PhotobookResults): Array<{
  type: 'cover' | 'title' | 'photo' | 'day-title' | 'back-cover'
  content: any
  dayKey?: string
}> {
  const pages: Array<{
    type: 'cover' | 'title' | 'photo' | 'day-title' | 'back-cover'
    content: any
    dayKey?: string
  }> = []

  // Front cover
  pages.push({ type: 'cover' as const, content: 'front' })
  
  // Title page
  pages.push({ type: 'title' as const, content: {} })

  // Add pages for each day
  Object.entries(results).forEach(([dayKey, images]) => {
    // Day title page
    pages.push({ 
      type: 'day-title' as const, 
      content: { dayKey, imageCount: images.length },
      dayKey 
    })

    // Photo pages
    images.forEach((imageUrl, index) => {
      pages.push({
        type: 'photo' as const,
        content: { imageUrl, index, dayKey },
        dayKey
      })
    })
  })

  // Back cover
  pages.push({ type: 'back-cover' as const, content: 'back' })

  return pages
}
