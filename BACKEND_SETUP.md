# Backend Setup Instructions

## Chat API Backend Requirements

The chat interface requires a backend server running on `http://localhost:8081` with the following endpoints:

### Required Endpoints:

1. **Create Session**: `POST /api/chat/sessions`
2. **Send Message**: `POST /api/chat/messages`
3. **Get Conversations**: `GET /api/chat/users/{userId}/conversations`
4. **Get Session Messages**: `GET /api/chat/users/{userId}/sessions/{sessionId}/messages`
5. **Delete Session**: `DELETE /api/chat/users/{userId}/sessions/{sessionId}`

### Database Schema:

The backend should have a user table with these fields:
- `id` (BIGINT, Primary Key)
- `email` (VARCHAR)
- `name` (VARCHAR)
- `first_name` (VARCHAR)
- `last_name` (VARCHAR)
- `profile_picture` (VARCHAR)
- `google_id` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Quick Start:

1. Ensure your Spring Boot backend is running
2. Verify it's accessible at `http://localhost:8081`
3. Check that CORS is configured to allow requests from `http://localhost:3000`
4. The chat interface will show a green dot when connected, red when offline

### Offline Mode:

If the backend is not available, the chat interface will:
- Show a red status indicator
- Display helpful error messages
- Provide mock responses for testing
- Show backend setup instructions

### User Authentication:

The chat interface expects authenticated users with:
- Google OAuth integration
- User data stored in localStorage as 'googleUser'
- Backend user ID mapping for database operations
