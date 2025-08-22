# TripAI Frontend - Backend Integration Guide

This document outlines the complete integration between the TripAI frontend (Next.js) and the Spring Boot backend.

## 🚀 Quick Start

### Prerequisites
1. **Backend**: Ensure the Spring Boot backend is running on `http://localhost:8081`
2. **Node.js**: Version 18+ 
3. **Environment**: Copy `.env.example` to `.env.local` and configure

### Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your backend URL and Google Client ID
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

## 🔗 Backend Integration Overview

The frontend is fully integrated with the Spring Boot backend through:

### Authentication System
- **Google OAuth**: Seamless authentication with JWT token management
- **Token Storage**: Secure token storage and automatic header injection
- **Session Management**: Automatic token validation and refresh

### API Integration
- **Travel Agent**: AI-powered chat for travel planning
- **Image Management**: Upload and manage travel photos
- **Image Search**: Semantic search using text, images, or mixed queries
- **Photobook Generation**: AI-powered photobook creation
- **Health Checks**: Service health monitoring

## 📡 API Endpoints

### Authentication
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/google` | POST | Google OAuth authentication |
| `/api/auth/login` | POST | Email/password login |
| `/api/auth/validate` | GET | JWT token validation |
| `/api/auth/logout` | POST | User logout |

### Travel Agent
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/travel-agent/chat` | POST | Chat with AI travel agent |

### Image Management
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/images` | POST | Upload images |
| `/api/images?userId={id}` | GET | Get user images |

### Image Search
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/search/text` | POST | Text-based image search |
| `/api/search/image` | POST | Image similarity search |
| `/api/search/mixed` | POST | Combined text and image search |

### Photobook
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/photobook/process` | POST | Generate photobook |
| `/api/photobook/health` | GET | Check photobook service |

### Health Checks
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Application health |
| `/api/health/embedding-service` | GET | Embedding service health |

## 🔐 Authentication Flow

### Google OAuth Flow
1. User clicks Google Sign-In button
2. Google OAuth returns credential
3. Frontend extracts user data from JWT
4. Frontend sends data to `/api/auth/google`
5. Backend creates/updates user and returns JWT token
6. Frontend stores token for future requests

### Authenticated Requests
```javascript
// Example authenticated request
const user = TripAIService.getCurrentUser();
const response = await fetch('/api/travel-agent/chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${user.token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ message: 'Plan my trip' })
});
```

## 🛠️ Service Layer

### TripAIService Class
The `TripAIService` class provides a clean interface to the backend:

```javascript
import { TripAIService } from '@/lib/api';

// Authentication
const user = await TripAIService.authenticateWithGoogle(googleData);

// Travel agent chat
const response = await TripAIService.chat({ 
  message: 'Plan a trip to Tokyo', 
  sessionId: 'session_123' 
});

// Image operations
const images = await TripAIService.uploadImages({
  userId: user.id,
  urls: ['https://example.com/photo.jpg'],
  title: 'Trip Photos'
});

// Search operations
const searchResults = await TripAIService.searchByText({
  userId: user.id,
  query: 'beautiful sunset',
  limit: 10
});
```

## 📝 Type Definitions

All backend API types are defined in `lib/types.ts`:

- **Authentication Types**: `User`, `AuthResponse`, `GoogleAuthRequest`
- **Travel Agent Types**: `TravelChatRequest`, `TravelChatResponse`, `TravelItinerary`
- **Image Types**: `ImageData`, `ImageUploadRequest`, `ImageSearchResponse`
- **Photobook Types**: `PhotobookRequest`, `PhotobookResponse`

## 🏗️ Component Integration

### useGoogleAuth Hook
```javascript
import { useGoogleAuth } from '@/hooks/use-google-auth';

export function LoginComponent() {
  const { user, isLoading, signIn, signOut } = useGoogleAuth();
  
  return (
    <div>
      {user ? (
        <button onClick={signOut}>Sign Out</button>
      ) : (
        <button onClick={signIn}>Sign In with Google</button>
      )}
    </div>
  );
}
```

### Chat Integration
```javascript
import { TripAIService } from '@/lib/api';

export function ChatComponent() {
  const sendMessage = async (message: string) => {
    const response = await TripAIService.chat({
      message,
      sessionId: 'chat_session_123'
    });
    // Handle response...
  };
}
```

## 🔧 Configuration

### Environment Variables
```env
# Backend Configuration
NEXT_PUBLIC_API_URL=http://localhost:8081

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id

# Optional Service URLs
PHOTOBOOK_BACKEND_URL=http://localhost:8081
EMBEDDING_SERVICE_URL=http://localhost:8081
```

### Backend Requirements
Ensure your Spring Boot backend:
1. Is running on port 8081 (or update `NEXT_PUBLIC_API_URL`)
2. Has CORS configured for `http://localhost:3000`
3. Has all required environment variables set
4. Has database and external services configured

## 🚦 Error Handling

### Authentication Errors
- Invalid tokens return 401 status
- Frontend automatically clears invalid tokens
- Users are redirected to login

### Service Errors
- Network errors show user-friendly messages
- Backend errors are logged for debugging
- Fallback responses provided for service unavailability

### Health Monitoring
- Health check endpoints monitor service status
- Automatic retry logic for transient failures
- Service degradation handling

## 📊 Request/Response Flow

### Example: Travel Agent Chat
```
Frontend → /api/travel-agent/chat (Next.js API route)
         → http://localhost:8081/api/travel-agent/chat (Spring Boot)
         → AI Processing (Gemini API)
         ← Travel recommendations with itinerary
        ← Formatted response
       ← JSON response to frontend
```

### Example: Image Search
```
Frontend → /api/search/text (Next.js API route)
         → http://localhost:8081/api/search/text (Spring Boot)
         → CLIP Embedding Service
         → PostgreSQL with pgvector
         ← Similar images with scores
        ← Search results
       ← JSON response to frontend
```

## 🔍 Debugging

### Backend Connection Issues
1. Check `NEXT_PUBLIC_API_URL` in `.env.local`
2. Verify backend is running on correct port
3. Check browser network tab for CORS errors
4. Verify backend CORS configuration

### Authentication Issues
1. Check Google Client ID configuration
2. Verify JWT token in localStorage
3. Check browser console for auth errors
4. Verify backend user creation

### API Response Issues
1. Check backend logs for errors
2. Verify request payload format
3. Check response headers and status codes
4. Use browser DevTools Network tab

## 🚀 Deployment

### Frontend Deployment
1. Build the application: `npm run build`
2. Update `NEXT_PUBLIC_API_URL` to production backend URL
3. Deploy to Vercel, Netlify, or your preferred platform

### Backend Integration
1. Ensure backend is deployed and accessible
2. Update CORS configuration for production domain
3. Configure SSL/HTTPS for production
4. Set up monitoring and logging

## 📈 Performance Optimization

### Caching Strategy
- Next.js API routes cache appropriate responses
- Client-side caching for user data
- Service worker for offline functionality

### Request Optimization
- Debounced search requests
- Pagination for large datasets
- Optimistic UI updates

### Error Recovery
- Automatic retry for failed requests
- Graceful degradation for service outages
- User feedback for all operations

## 🔄 Future Enhancements

### Planned Features
- Real-time notifications
- Offline support
- Advanced caching strategies
- Performance analytics
- Enhanced error reporting

### Scalability Considerations
- Load balancing for multiple backend instances
- CDN integration for static assets
- Database connection pooling
- Microservice architecture support

---

For additional support, refer to the Backend_README.md or contact the development team.
