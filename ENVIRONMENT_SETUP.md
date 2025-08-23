# Environment Variables Setup

This document explains how to set up the required environment variables for the Trip.AI frontend application.

## Required Environment Variables

Create a `.env.local` file in the root directory with the following variables:

### 1. ImgBB API Key

```env
IMGBB_API_KEY=your_imgbb_api_key_here
```

**How to get ImgBB API Key:**
1. Go to [ImgBB.com](https://imgbb.com/)
2. Create a free account or sign in
3. Go to [API documentation](https://api.imgbb.com/)
4. Get your API key from the settings page
5. Copy the API key and paste it in your `.env.local` file

**Why we need this:**
- Used for uploading user images to ImgBB cloud storage
- Required for image search functionality
- Provides reliable image hosting for uploaded photos

### 2. Backend API URL

```env
NEXT_PUBLIC_API_URL=http://localhost:8081
```

**For local development:**
- Use `http://localhost:8081` if running the Spring Boot backend locally
- Use the deployed backend URL for production

### 3. Complete .env.local Example

```env
# ImgBB API for image uploads
IMGBB_API_KEY=your_imgbb_api_key_here

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8081
```

## Security Notes

1. **Never commit API keys to version control**
   - Add `.env.local` to your `.gitignore` file
   - Use different API keys for development and production

2. **ImgBB API Limits**
   - Free tier: 32 MB per image, unlimited images
   - Check [ImgBB pricing](https://imgbb.com/pricing) for higher limits

3. **Frontend vs Backend Environment Variables**
   - Variables starting with `NEXT_PUBLIC_` are accessible in the browser
   - Variables without `NEXT_PUBLIC_` are server-side only
   - The `IMGBB_API_KEY` is server-side only for security

## Verification

To verify your setup is working:

1. Start the development server: `npm run dev`
2. Go to the image search page
3. Try uploading an image
4. Check the browser console for any API errors

## Troubleshooting

### "ImgBB API key not configured" Error
- Check that `IMGBB_API_KEY` is set in `.env.local`
- Restart the development server after adding environment variables
- Verify the API key is correct (test it directly with ImgBB API)

### "Authentication required" Error
- Make sure you're logged in to the application
- Check that the JWT token is properly stored in localStorage
- Try logging out and logging back in

### Image Upload Fails
- Check browser console for detailed error messages
- Verify image file size is under 32MB (ImgBB free tier limit)
- Ensure image format is supported (JPG, PNG, GIF, WebP)
