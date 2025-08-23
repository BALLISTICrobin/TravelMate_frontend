import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const apiKey = process.env.IMGBB_API_KEY
    if (!apiKey) {
      console.error('IMGBB_API_KEY is not set in the environment')
      return NextResponse.json({ error: 'Server misconfiguration: IMGBB_API_KEY missing' }, { status: 500 })
    }

    const formData = await request.formData()
    const image = formData.get('image') as File

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // First attempt: multipart/form-data upload
    try {
      const imgbbFormData = new FormData()
      // Preserve filename if available
      const filename = (image as any)?.name || 'upload.jpg'
      imgbbFormData.append('image', image, filename)
      imgbbFormData.append('name', filename)

      const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: 'POST',
        body: imgbbFormData
      })

      const result = await response.json()

      if (result?.success) {
        return NextResponse.json({ success: true, url: result.data.url })
      } else {
        console.warn('ImgBB multipart upload returned non-success:', result)
        // Fallthrough to base64 attempt
      }
    } catch (err) {
      console.warn('ImgBB multipart upload failed, will retry with base64:', err)
    }

    // Fallback attempt: send base64 payload per ImgBB docs
    try {
      const arrayBuffer = await image.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')

      const params = new URLSearchParams()
      params.set('key', apiKey)
      params.set('image', base64)
      // Optional: name
      const filename = (image as any)?.name || 'upload.jpg'
      params.set('name', filename)

      const responseB64 = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      })

      const resultB64 = await responseB64.json()

      if (resultB64?.success) {
        return NextResponse.json({ success: true, url: resultB64.data.url })
      } else {
        console.error('ImgBB base64 upload failed:', resultB64)
        return NextResponse.json(
          { error: 'ImgBB upload failed', details: resultB64?.error || resultB64 },
          { status: 400 }
        )
      }
    } catch (err) {
      console.error('ImgBB base64 upload threw error:', err)
      return NextResponse.json(
        { error: 'ImgBB upload failed', details: (err as Error)?.message || String(err) },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error uploading image:', error)
    return NextResponse.json(
      { error: 'Failed to upload image', details: (error as Error)?.message || String(error) },
      { status: 500 }
    )
  }
}
