# TripAI Backend API Documentation

A comprehensive Spring Boot backend application for TripAI - an intelligent travel planning platform with AI-powered chat, image search, and photobook generation capabilities.

## 🚀 Overview

TripAI Backend provides a robust REST API for:
- **Authentication & Authorization** - JWT-based security with Google OAuth integration
- **AI Travel Agent** - Conversational travel planning with personalized recommendations
- **Image Search** - Advanced CLIP-based semantic image search (text, image, and mixed queries)
- **Photobook Generation** - AI-powered travel photobook creation
- **User Management** - Complete user profile and session management

## 🏗️ Architecture

- **Framework**: Spring Boot 3.x
- **Security**: Spring Security with JWT authentication
- **Database**: PostgreSQL with pgvector for embeddings
- **AI Integration**: Google Gemini API for conversational AI
- **Documentation**: OpenAPI 3.0 (Swagger)
- **External Services**: CLIP embedding service, Serper API for search

## 🔧 Configuration

### Environment Variables
```properties
# Server Configuration
PORT=8081

# Database (Neon PostgreSQL)
SPRING_DATASOURCE_URL=jdbc:postgresql://your-postgres-host/database
SPRING_DATASOURCE_USERNAME=your-username
SPRING_DATASOURCE_PASSWORD=your-password

# AI Services
GEMINI_API_KEY=your-gemini-api-key
SERPER_API_KEY=your-serper-api-key

# External Services
PHOTOBOOK_SERVICE_URL=http://localhost:8080
EMBEDDING_SERVICE_URL=http://localhost:8080

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
```

### Local Development
```bash
# Clone and navigate to project
cd Spring-boot-application

# Run the application
./mvnw spring-boot:run

# Application will be available at:
# API: http://localhost:8081
# Swagger UI: http://localhost:8081/swagger-ui.html
```

## 🔐 Authentication & Authorization

### Overview
- **JWT-based authentication** with Bearer token authorization
- **Google OAuth integration** for seamless user onboarding
- **Email/password login** support
- **Stateless session management**

### Security Configuration
- Public endpoints: `/api/auth/**`, `/api/health/**`, Swagger docs
- Protected endpoints: All other `/api/**` routes require valid JWT token
- CORS enabled for frontend integration

---

## 📚 API Endpoints

### 🔑 Authentication Endpoints

#### 1. Google OAuth Authentication
**POST** `/api/auth/google`

Authenticate user with Google OAuth token and receive JWT.

**Request:**
```json
{
  "googleId": "google_user_id",
  "email": "user@example.com", 
  "name": "John Doe",
  "firstName": "John",
  "lastName": "Doe",
  "profilePicture": "https://profile-url.jpg",
  "idToken": "google_id_token"
}
```

**Response (200):**
```json
{
  "id": 1,
  "googleId": "google_user_id",
  "email": "user@example.com",
  "name": "John Doe", 
  "firstName": "John",
  "lastName": "Doe",
  "profilePicture": "https://profile-url.jpg",
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00",
  "isNewUser": false
}
```

#### 2. Email/Password Login
**POST** `/api/auth/login`

Login with email and password to receive JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "googleId": "optional_google_id"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "userId": 1,
  "email": "user@example.com",
  "name": "John Doe"
}
```

#### 3. Token Validation
**GET** `/api/auth/validate`

Validate JWT token and get user information.

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer", 
  "userId": 1,
  "email": "user@example.com",
  "name": "John Doe"
}
```

**Response (401):**
```json
{
  "error": "Invalid token"
}
```

#### 4. Logout
**POST** `/api/auth/logout`

Logout current user (client-side token removal).

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

### 🤖 AI Travel Agent Endpoints

#### 1. Chat with Travel Agent
**POST** `/api/travel-agent/chat`

Send message to AI travel agent for personalized travel recommendations.

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "message": "I want to plan a 5-day trip to Tokyo in March",
  "sessionId": "session_123"
}
```

**Response (200):**
```json
{
  "message": "I'd be happy to help you plan a 5-day trip to Tokyo in March! March is a wonderful time to visit as it's cherry blossom season...",
  "sessionId": "session_123",
  "timestamp": "2025-01-15T10:30:00.000+00:00",
  "itinerary": {
    "destination": "Tokyo, Japan",
    "duration": "5 days",
    "startDate": "2025-03-15",
    "endDate": "2025-03-19",
    "overview": {
      "description": "A perfect 5-day Tokyo adventure...",
      "highlights": ["Cherry blossoms", "Traditional temples", "Modern districts"],
      "estimatedBudget": "$2000-3000",
      "bestTimeToVisit": "March-May, September-November"
    },
    "days": [
      {
        "day": 1,
        "date": "2025-03-15",
        "title": "Arrival & Shibuya Exploration",
        "items": [
          {
            "type": "attraction",
            "name": "Shibuya Crossing",
            "description": "World's busiest pedestrian crossing",
            "location": "Shibuya, Tokyo",
            "rating": 4.5,
            "reviewsCount": 15420,
            "imageUrl": "https://example.com/shibuya.jpg",
            "duration": "1 hour",
            "bookingLink": "https://booking-link.com"
          }
        ]
      }
    ]
  },
  "intent": "trip_planning"
}
```

**Response (500):**
```json
{
  "message": "I'm sorry, I encountered an error. Please try again.",
  "sessionId": "session_123",
  "timestamp": "2025-01-15T10:30:00.000+00:00"
}
```

#### 2. Travel Agent Health Check
**GET** `/api/travel-agent/health`

Check if Travel Agent service is running.

**Response (200):**
```
Travel Agent is running!
```

---

### 🖼️ Image Management Endpoints

#### 1. Upload Images
**POST** `/api/images`

Upload one or more image URLs for the authenticated user. (Current backend stores basic metadata; embeddings are handled internally – the response does NOT include raw embedding vectors.)

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "userId": "user_123",
  "urls": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ],
  "title": "Tokyo Trip Photos",
  "description": "Beautiful photos from my Tokyo vacation"
}
```

**Response (200):**
```json
[
  {
    "id": 12,
    "userId": "user_123",
    "url": "https://example.com/image1.jpg",
    "title": "Tokyo Trip Photos",
    "description": "Beautiful photos from my Tokyo vacation",
    "createdAt": "2025-08-22T17:38:58.410Z",
    "score": null
  },
  {
    "id": 13,
    "userId": "user_123",
    "url": "https://example.com/image2.jpg",
    "title": "Tokyo Trip Photos",
    "description": "Beautiful photos from my Tokyo vacation",
    "createdAt": "2025-08-22T17:38:58.411Z",
    "score": null
  }
]
```

#### 2. Get User Images
**GET** `/api/images/user/{userId}`

Retrieve all images for a specific user.

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response (200):**
```json
[
  {
    "id": 12,
    "userId": "user_123",
    "url": "https://example.com/image1.jpg",
    "title": "Tokyo Trip Photos",
    "description": "Beautiful photos from my Tokyo vacation",
    "createdAt": "2025-08-22T17:38:58.410Z",
    "score": null
  }
]
```

**Response (403):**
```json
{
  "error": "Access denied"
}
```

---

### 🔍 Image Search Endpoints

#### 1. Search by Text
**POST** `/api/search/text`

Search images using natural language text queries.

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "userId": "user_123",
  "query": "beautiful sunset over mountains",
  "limit": 10
}
```

**Response (200):**
```json
{
  "images": [
    {
      "id": 21,
      "userId": "user_123",
      "url": "https://example.com/sunset.jpg",
      "title": "Mountain Sunset",
      "description": "Beautiful sunset over the Alps",
      "createdAt": "2025-08-22T17:38:58.415Z",
      "score": 0.95
    }
  ],
  "totalResults": 1,
  "query": "beautiful sunset over mountains",
  "executionTimeMs": 250
}
```

#### 2. Search by Image
**POST** `/api/search/image`

Search for similar images using an image URL.

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "userId": "user_123",
  "url": "https://example.com/reference-image.jpg",
  "limit": 10
}
```

**Response (200):**
```json
{
  "images": [
    {
      "id": 22,
      "userId": "user_123",
      "url": "https://example.com/similar-image.jpg",
      "title": "Similar Landscape",
      "description": "Mountain landscape similar to reference",
      "createdAt": "2025-08-22T17:38:58.422Z",
      "score": 0.88
    }
  ],
  "totalResults": 1,
  "query": "image_similarity",
  "executionTimeMs": 300
}
```

#### 3. Mixed Search
**POST** `/api/search/mixed`

Search using both text and image with weighted combination.

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "userId": "user_123",
  "query": "sunset landscape",
  "url": "https://example.com/reference.jpg",
  "textWeight": 0.6,
  "imageWeight": 0.4,
  "limit": 10
}
```

**Response (200):**
```json
{
  "images": [
    {
      "id": 23,
      "userId": "user_123",
      "url": "https://example.com/mixed-result.jpg",
      "title": "Perfect Sunset",
      "description": "Combines text and visual similarity",
      "createdAt": "2025-08-22T17:38:58.417Z",
      "score": 0.92
    }
  ],
  "totalResults": 1,
  "query": "sunset landscape",
  "executionTimeMs": 400
}
```

---

### 📸 Photobook Generation Endpoints

#### 1. Process Photobook
**POST** `/api/photobook/process`

Generate an AI-powered photobook from travel photos and itinerary.

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request (matches current DTOs – DayData with description + imageUrls):**
```json
{
  "days": {
    "day1": {
      "description": "Arrival in Tokyo and evening exploration",
      "imageUrls": [
        "https://example.com/day1-1.jpg",
        "https://example.com/day1-2.jpg"
      ]
    },
    "day2": {
      "description": "Temple visits and cultural immersion",
      "imageUrls": [
        "https://example.com/day2-1.jpg"
      ]
    }
  }
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Photobook generated successfully",
  "results": {
    "day1": [
      "Generated layout for Tokyo day 1",
      "Applied artistic filters"
    ],
    "day2": [
      "Created temple-themed layout",
      "Added cultural context"
    ]
  },
  "processingStats": {
    "day1": {
      "imagesProcessed": 2,
      "processingTimeMs": 5000,
      "layoutsGenerated": 3
    },
    "day2": {
      "imagesProcessed": 1,
      "processingTimeMs": 2500,
      "layoutsGenerated": 2
    }
  }
}
```

**Response (500):**
```json
{
  "status": "error",
  "message": "Internal server error: Failed to process images"
}
```

#### 2. Photobook Health Check
**GET** `/api/photobook/health`

Check photobook service health status.

**Response (200):**
```json
{
  "status": "success",
  "message": "Photobook service is healthy",
  "results": null,
  "processingStats": null
}
```

**Response (503):**
```json
{
  "status": "unhealthy",
  "message": "Photobook service is unavailable"
}
```

---

### 🏥 Health Check Endpoints

#### 1. Application Health
**GET** `/api/health`

Basic application health check.

**Response (200):**
```json
{
  "status": "healthy",
  "timestamp": 1705320600000
}
```

#### 2. Embedding Service Health
**GET** `/api/health/embedding-service`

Check external embedding service status.

**Response (200):**
```json
{
  "embedding_service_healthy": true,
  "status": "healthy", 
  "timestamp": 1705320600000
}
```

**Response (503):**
```json
{
  "embedding_service_healthy": false,
  "status": "unhealthy",
  "timestamp": 1705320600000
}
```

---

## 🔒 Security Implementation

### JWT Token Flow
1. **Authentication**: User logs in via Google OAuth or email/password
2. **Token Generation**: Server generates JWT with user ID and email
3. **Token Storage**: Client stores token securely (localStorage/sessionStorage)
4. **Request Authorization**: Include token in Authorization header: `Bearer {token}`
5. **Token Validation**: Server validates token on each protected request

### Protected Routes
All `/api/**` endpoints require valid JWT except:
- `/api/auth/**` - Authentication endpoints
- `/api/health/**` - Health check endpoints  
- `/api/**/health` - Service-specific health checks
- Swagger documentation endpoints

### CORS Configuration
- Configured for frontend origins: `http://localhost:3000`, `http://localhost:3001`
- Can be customized via `@CrossOrigin` annotations

---

## 🛠️ Error Handling

### Standard Error Responses

**400 Bad Request:**
```json
{
  "error": "Invalid request parameters"
}
```

**401 Unauthorized:**
```json
{
  "error": "Invalid token"
}
```

**403 Forbidden:**
```json
{
  "error": "Access denied"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error",
  "message": "Detailed error description"
}
```

---

## 📋 Common Integration Patterns

### Frontend Authentication Flow

#### 🔐 Authentication Requirements for Frontend
**IMPORTANT**: Before accessing any protected API endpoints, users MUST authenticate first. All protected routes require a valid JWT token.

#### Protected vs Public Routes

**🟢 Public Routes (No authentication required):**
- `/api/auth/**` - Authentication endpoints
- `/api/health/**` - Health check endpoints
- `/swagger-ui/**` - API documentation
- `/v3/api-docs/**` - OpenAPI specifications

**🔒 Protected Routes (JWT token required):**
- `/api/travel-agent/**` - AI chat and travel planning
- `/api/images/**` - Image management and uploads
- `/api/search/**` - Image search functionality 
- `/api/photobook/**` - Photobook generation
- `/api/users/**` - User profile management

#### Complete Authentication Implementation

```javascript
// 1. Check if user is logged in before accessing protected routes
const checkAuth = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return user.token && user.id;
};

// 2. Redirect to login if not authenticated
const requireAuth = (protectedFunction) => {
  if (!checkAuth()) {
    // Redirect to login page or show login modal
    window.location.href = '/login';
    return;
  }
  return protectedFunction();
};

// 3. Login with Google OAuth
const loginWithGoogle = async (googleAuthData) => {
  try {
    const loginResponse = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(googleAuthData)
    });
    
    if (loginResponse.ok) {
      const user = await loginResponse.json();
      // Store user data and token
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    } else {
      throw new Error('Login failed');
    }
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
};

// 4. Setup authenticated request headers
const getAuthHeaders = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (!user.token) {
    throw new Error('No authentication token found');
  }
  
  return {
    'Authorization': `Bearer ${user.token}`,
    'Content-Type': 'application/json'
  };
};

// 5. Make authenticated requests with error handling
const authenticatedFetch = async (url, options = {}) => {
  if (!checkAuth()) {
    throw new Error('User not authenticated');
  }
  
  const headers = {
    ...getAuthHeaders(),
    ...(options.headers || {})
  };
  
  const response = await fetch(url, {
    ...options,
    headers
  });
  
  // Handle 401 Unauthorized - token expired or invalid
  if (response.status === 401) {
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Authentication expired');
  }
  
  return response;
};

// 6. Example: Protected route usage
const startChatSession = async (message) => {
  return requireAuth(async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const response = await authenticatedFetch('/api/travel-agent/chat', {
      method: 'POST',
      body: JSON.stringify({ 
        message: message, 
        sessionId: `session_${user.id}_${Date.now()}` 
      })
    });
    return response.json();
  });
};

// 7. Route guard for React/Next.js
const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const auth = checkAuth();
    setIsAuthenticated(auth);
    setLoading(false);
    
    if (!auth) {
      router.push('/login');
    }
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return null;
  
  return children;
};
```

#### Frontend Authentication Checklist

✅ **Before making any API calls to protected endpoints:**
1. Check if user is authenticated (`localStorage.getItem('user')`)
2. Verify JWT token exists and is not expired
3. Include `Authorization: Bearer {token}` header in all requests
4. Handle 401/403 responses by redirecting to login
5. Implement route guards for protected pages

✅ **Error Handling:**
- Handle network errors gracefully
- Show appropriate error messages for auth failures
- Automatic token refresh if supported
- Logout and redirect on token expiration

### Image Upload and Search Flow
```javascript
// Always check authentication first
const uploadImages = async (imageData) => {
  return requireAuth(async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const response = await authenticatedFetch('/api/images', {
      method: 'POST',
      body: JSON.stringify({
        userId: user.id,
        urls: imageData.urls,
        title: imageData.title
      })
    });
    return response.json();
  });
};

// Search with authentication
const searchImages = async (query) => {
  return requireAuth(async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const response = await authenticatedFetch('/api/search/text', {
      method: 'POST',
      body: JSON.stringify({
        userId: user.id,
        query: query,
        limit: 10
      })
    });
    return response.json();
  });
};
```

---

## 🚀 Deployment

### Environment Setup
1. **Database**: Set up PostgreSQL with pgvector extension
2. **External Services**: Configure embedding service and photobook service
3. **API Keys**: Set Gemini and Serper API keys
4. **Environment Variables**: Configure all required environment variables

### Docker Deployment
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/tripai-backend.jar app.jar
EXPOSE 8081
CMD ["java", "-jar", "/app.jar"]
```

### Health Monitoring
- Application health: `/api/health`
- Service dependencies: `/api/health/embedding-service`
- Swagger documentation: `/swagger-ui.html`

---

## 📖 API Documentation

- **Swagger UI**: `http://localhost:8081/swagger-ui.html`
- **OpenAPI Spec**: `http://localhost:8081/v3/api-docs`
- **API Docs**: `http://localhost:8081/api-docs`

---

## 🔧 Development Notes

### Key Dependencies
- Spring Boot 3.x
- Spring Security
- Spring Data JPA
- PostgreSQL Driver
- JWT Library
- OpenAPI/Swagger
- Jackson for JSON processing

### Database Schema
- Users table with Google OAuth integration
- Images table with embedding vectors (pgvector)
- Automatic schema updates via Hibernate DDL

### Logging
- Detailed request/response logging for debugging
- Configurable log levels via `application.properties`
- Structured logging for production monitoring

---

This documentation provides everything needed for frontend integration and backend deployment. For additional details, refer to the Swagger documentation available when the application is running.
