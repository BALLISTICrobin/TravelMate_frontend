# AI Photobook Feature Documentation

## Overview
The AI Photobook feature allows users to create beautiful, AI-generated photobooks from their travel photos. The system intelligently organizes photos by day, creates collages, and generates description pages.

## Features

### 1. **Multi-Day Photo Organization**
- Add multiple days to your travel journey
- Upload photos for each day
- Write descriptions for each day's experiences

### 2. **AI Processing**
- **Smart Image Filtering**: Removes blurry and duplicate images
- **Intelligent Clustering**: Groups similar photos together using CLIP embeddings
- **Advanced Collage Generation**: Creates beautiful treemap-style collages
- **Auto-Generated Covers**: Creates front and back covers using AI

### 3. **Interactive Flipbook**
- Turn.js powered flipbook experience
- Responsive design for all devices
- Smooth page turning animations

## Technical Implementation

### Frontend Components
- **Main Page**: `/app/photobook/page.tsx`
- **Navigation**: Updated to include AI Photobook link
- **Flipbook Viewer**: Custom iframe-based viewer with PostMessage communication

### API Routes
- **`/api/photobook/process`**: Processes photobook data via backend service
- **`/api/upload-image`**: Handles image uploads to ImgBB
- **`/api/generate-cover`**: Generates cover images using AI or image search

### Backend Integration
- **Photobook Service**: Connects to FastAPI service at `http://localhost:8080`
- **Image Processing**: Blur detection, similarity filtering, clustering
- **Collage Generation**: TreeMap-style layout with saliency cropping

### AI Services Used
1. **Runware AI**: Primary image generation for covers
2. **Serper API**: Fallback image search for covers
3. **ImgBB**: Image hosting and storage
4. **Gemini AI**: Description processing and cover prompts

## Usage Flow

1. **Navigate to AI Photobook**: Click "AI Photobook" in the navigation
2. **Add Days**: Click "Add Day" to create day entries
3. **Upload Photos**: Upload photos for each day using the file picker
4. **Add Descriptions**: Write descriptions for each day's activities
5. **Generate Photobook**: Click "Generate AI Photobook" to process
6. **View Result**: Interactive flipbook opens in a modal

## Configuration

### Environment Variables Required
```env
# Image Upload
IMGBB_API_KEY=your_imgbb_api_key

# AI Services
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-1.5-flash
SERPER_API_KEY=your_serper_api_key
RUNWARE_API_KEY=your_runware_api_key

# Backend Service
NEXT_PUBLIC_PHOTOBOOK_API_URL=http://localhost:8080
```

### Backend Service Requirements
- FastAPI Photobook Service running on port 8080
- Endpoints: `/process-photobook`
- Image processing capabilities (blur detection, clustering, collage generation)

## File Structure
```
app/
├── photobook/
│   └── page.tsx              # Main photobook interface
├── api/
│   ├── photobook/process/
│   │   └── route.ts          # Backend integration
│   ├── upload-image/
│   │   └── route.ts          # Image upload handler
│   └── generate-cover/
│       └── route.ts          # Cover generation
Flipbook/
├── photobook.html            # Dynamic flipbook viewer
├── photobook.css             # Enhanced styling
├── jquery.js                 # jQuery library
└── turn.js                   # Turn.js flipbook library
components/
└── navigation.tsx            # Updated with photobook link
```

## Styling

### Modern UI Features
- **Gradient Backgrounds**: Blue to cyan gradients
- **Glass Morphism**: Backdrop blur effects
- **Smooth Animations**: Loading spinners and transitions
- **Responsive Design**: Works on all screen sizes
- **Modern Cards**: Elevated cards with shadows

### Flipbook Styling
- **Professional Look**: Dark covers with elegant typography
- **High Quality Images**: Proper aspect ratios and cropping
- **Smooth Transitions**: Page turning animations
- **Responsive Layout**: Adapts to container size

## Error Handling

1. **Image Upload Failures**: Graceful fallback with error messages
2. **Backend Service Errors**: User-friendly error notifications
3. **AI Service Failures**: Fallback to placeholder images
4. **Network Issues**: Retry mechanisms and timeout handling

## Performance Considerations

1. **Image Optimization**: Automatic resizing and compression
2. **Lazy Loading**: Images loaded as needed
3. **Caching**: Server-side caching for AI-generated content
4. **Background Processing**: Non-blocking UI during generation

## Future Enhancements

1. **Custom Themes**: Multiple photobook styles and themes
2. **Download Options**: PDF export functionality
3. **Social Sharing**: Direct sharing to social platforms
4. **Template Gallery**: Pre-designed layout templates
5. **Collaborative Editing**: Multi-user photobook creation
