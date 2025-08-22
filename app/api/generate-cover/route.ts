import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { prompt, type, isBackCover = false } = await request.json()

    if (type === 'runware') {
      // Try Runware AI first
      try {
        const enhancedPrompt = isBackCover 
          ? `Beautiful travel photobook back cover: ${prompt}, thank you message, elegant ending, gratitude theme`
          : `Beautiful travel photobook front cover: ${prompt}, title design, adventure theme`

        const runwareResponse = await fetch('https://api.runware.ai/v1/images/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.RUNWARE_API_KEY}`
          },
          body: JSON.stringify({
            prompt: enhancedPrompt,
            width: 400,
            height: 600,
            steps: 20,
            guidance_scale: 7.5
          })
        })

        if (runwareResponse.ok) {
          const result = await runwareResponse.json()
          return NextResponse.json({ 
            success: true,
            imageUrl: result.data[0].url,
            source: 'runware'
          })
        }
      } catch (error) {
        console.error('Runware AI error:', error)
      }
    }

    // Fallback to Serper image search
    const searchQuery = isBackCover 
      ? `travel memories thank you photobook ending ${prompt} high quality`
      : `travel photobook cover ${prompt} high quality`

    const serperResponse = await fetch('https://google.serper.dev/images', {
      method: 'POST',
      headers: {
        'X-API-KEY': process.env.SERPER_API_KEY!,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        q: searchQuery,
        num: 5
      })
    })

    if (!serperResponse.ok) {
      throw new Error('Serper API error')
    }

    const serperResult = await serperResponse.json()
    
    // Filter for high-quality images
    let selectedImage = null
    if (serperResult.images && serperResult.images.length > 0) {
      const highQualityImages = serperResult.images.filter((img: any) => 
        img.imageWidth >= 300 && 
        img.imageHeight >= 400 &&
        !img.imageUrl.includes('favicon')
      )
      
      selectedImage = highQualityImages.length > 0 
        ? highQualityImages[0] 
        : serperResult.images[0]
    }

    const fallbackColor = isBackCover ? '8B5CF6' : '3B82F6'
    const fallbackText = isBackCover ? 'Thank+You' : 'Travel+Photobook'
    const imageUrl = selectedImage?.imageUrl || `https://via.placeholder.com/400x600/${fallbackColor}/FFFFFF?text=${fallbackText}`

    return NextResponse.json({ 
      success: true,
      imageUrl,
      source: selectedImage ? 'serper' : 'placeholder'
    })
  } catch (error) {
    console.error('Error generating cover:', error)
    const fallbackColor = '6B7280'
    const fallbackText = 'Cover+Error'
    return NextResponse.json(
      { 
        success: false,
        imageUrl: `https://via.placeholder.com/400x600/${fallbackColor}/FFFFFF?text=${fallbackText}`,
        source: 'error'
      },
      { status: 200 } // Return placeholder instead of error
    )
  }
}
