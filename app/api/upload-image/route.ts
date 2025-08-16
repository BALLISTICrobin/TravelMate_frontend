import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const image = formData.get('image') as File

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Create a new FormData for ImgBB
    const imgbbFormData = new FormData()
    imgbbFormData.append('image', image)

    // Upload to ImgBB
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, {
      method: 'POST',
      body: imgbbFormData
    })

    const result = await response.json()

    if (result.success) {
      return NextResponse.json({
        success: true,
        url: result.data.url
      })
    } else {
      throw new Error('ImgBB upload failed')
    }
  } catch (error) {
    console.error('Error uploading image:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}
