# Photobook Feature

## Overview

The Photobook feature allows users to create and view AI-processed photobooks from their travel memories. The system integrates with a backend API to process photos and generate beautiful collages and layouts.

## Pages & Components

### 1. Photobook Overview (`/photobook/overview`)
- **File**: `app/photobook/overview/page.tsx`
- **Purpose**: Main landing page showing all user photobooks
- **Features**:
  - Grid layout of photobook cards
  - Statistics dashboard (total photobooks, photos, days)
  - Search and filter capabilities (planned)
  - "Create New Photobook" CTA

### 2. Photobook Details (`/photobook/details/[id]`)
- **File**: `app/photobook/details/[id]/page.tsx` 
- **Purpose**: View a specific photobook with all processed images
- **Features**:
  - Full-screen image viewer with navigation
  - Organized by days with descriptions and collages
  - Download and share functionality
  - Responsive design for mobile/desktop

### 3. Photobook Creation (`/photobook`)
- **File**: `app/photobook/page.tsx` (existing)
- **Purpose**: Create new photobooks by uploading photos and descriptions
- **Features**:
  - Day-by-day photo upload
  - Description text input
  - AI processing integration

## Components

### PhotobookCard (`components/photobook-card.tsx`)
- **Purpose**: Reusable card component for displaying photobook previews
- **Features**:
  - Hover effects and animations
  - Status indicators (Ready, Processing, Draft)
  - Tags display
  - Statistics (days, photos, creation date)
  - Like and share actions

### LoadingSpinner (`components/ui/loading-spinner.tsx`)
- **Purpose**: Consistent loading states across the app
- **Features**:
  - Multiple sizes (sm, md, lg)
  - Customizable text and styling

## API Integration

### Backend API
- **URL**: `http://localhost:8081/api/photobook/process`
- **Method**: POST
- **Purpose**: Process uploaded photos and generate photobook layouts

#### Request Format
```json
{
  "days": {
    "day1": {
      "description": "We went to the sea and enjoyed the beautiful sunset...",
      "imageUrls": [
        "https://i.ibb.co/x8LTGWnY/andy-holmes-D6-Tq-Ia-t-WRY-unsplash.jpg",
        "https://i.ibb.co/xSfnm3pD/edgar-n-KC772-R-qog-unsplash.jpg"
      ]
    }
  }
}
```

#### Response Format
```json
{
  "status": "success",
  "message": "Successfully processed 2 days",
  "results": {
    "day1": [
      "https://i.ibb.co/nNkZ46vR/day1-description.jpg",
      "https://i.ibb.co/HTXktbMg/day1-cluster-0-collage.jpg",
      "https://i.ibb.co/YTfRgLkn/day1-cluster-1-single.jpg"
    ]
  }
}
```

### Frontend API Routes

#### `/api/photobook/process`
- **File**: `app/api/photobook/process/route.ts`
- **Purpose**: Proxy requests to backend API
- **Features**: Error handling and response formatting

#### `/api/photobook/[id]`
- **File**: `app/api/photobook/[id]/route.ts`
- **Purpose**: Fetch specific photobook details
- **Note**: Currently uses mock data, should be connected to database

## Utilities

### Photobook API (`lib/photobook-api.ts`)
- **Purpose**: Centralized API functions for photobook operations
- **Functions**:
  - `processPhotobook()` - Send photos for processing
  - `getPhotobookDetails()` - Fetch photobook by ID
  - `getAllPhotobooks()` - Get all user photobooks
  - `savePhotobook()` - Save/update photobook data

## Design Features

### Modern UI/UX
- **Color Scheme**: Blue to purple gradients for modern feel
- **Animations**: Smooth hover effects and transitions
- **Responsive**: Mobile-first design with breakpoints
- **Accessibility**: Proper ARIA labels and keyboard navigation

### Image Optimization
- **Lazy Loading**: Images load as they come into view
- **Error Handling**: Fallback to placeholder on load failure
- **Responsive Images**: Proper sizing for different screen sizes

### Loading States
- **Skeleton Loading**: Placeholder content while loading
- **Progressive Enhancement**: Content loads incrementally
- **Error Boundaries**: Graceful error handling

## Navigation

The photobook feature is integrated into the main navigation:
- **"Photobooks"** - Links to overview page (`/photobook/overview`)
- **"Create Photobook"** - Links to creation page (`/photobook`)

## Future Enhancements

1. **Database Integration**: Replace mock data with real database
2. **User Authentication**: Connect with user accounts
3. **Search & Filter**: Add search and filtering on overview page
4. **Social Features**: Sharing, likes, comments
5. **Print Integration**: Physical photobook ordering
6. **Templates**: Pre-designed layout templates
7. **Collaborative Editing**: Multiple users can contribute
8. **Advanced Analytics**: Usage statistics and insights

## Development Notes

- Built with Next.js 15 and React 18
- Uses Tailwind CSS for styling
- TypeScript for type safety
- Radix UI components for accessibility
- Lucide React for icons

## Testing the Feature

1. Start the development server: `npm run dev`
2. Navigate to `/photobook/overview` to see the photobook list
3. Click "View Full Photobook" on any card to see details
4. Use the image viewer to browse photos
5. Test responsive design on different screen sizes
