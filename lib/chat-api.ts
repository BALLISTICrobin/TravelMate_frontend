/**
 * Chat Management API Service
 * Integrates with backend endpoints for session and message management
 */

const CHAT_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'}/api/chat`;

export interface ChatSession {
  id: number;
  sessionId: string;
  userId: string | number; // Support both Google ID (string) and database ID (number)
  createdAt: string;
  messageCount: number;
}

export interface ChatMessage {
  id: number;
  conversationId: number;
  sessionId: string;
  messageType: 'user' | 'assistant';
  rawData: string;
  timestamp: string;
}

export interface CreateSessionRequest {
  userId: string | number; // Support both Google ID (string) and database ID (number)
  sessionId: string;
}

export interface SendMessageRequest {
  sessionId: string;
  userId: string | number; // Support both Google ID (string) and database ID (number)
  message: string;
}

export interface ParsedMessage {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  intent?: string;
  itinerary?: any;
  suggestions?: string[];
  rawData?: any;
  attachedImages?: string[];
}

export class ChatAPIService {
  private static baseUrl = CHAT_BASE_URL;

  /**
   * Get current user ID from localStorage or return default for backwards compatibility
   */
  private static getCurrentUserId(): string | number {
    if (typeof window === 'undefined') return 'anonymous'; // Default for SSR
    
    try {
      // First try to get from authenticated user data
      const storedUser = localStorage.getItem('googleUser');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        // Use backend user ID if available (from database)
        if (user.userId) return parseInt(user.userId);
        // Use Google ID as string if no database ID available
        if (user.id) {
          console.log('Using Google ID:', user.id);
          return user.id; // Return Google ID as string for backend lookup
        }
      }
      
      // Check if there's an auth token indicating successful backend authentication
      const authToken = localStorage.getItem('authToken');
      if (authToken) {
        // Parse token to get user ID if it's a JWT
        try {
          const tokenPayload = JSON.parse(atob(authToken.split('.')[1]));
          if (tokenPayload.userId) return parseInt(tokenPayload.userId);
          if (tokenPayload.sub) return tokenPayload.sub; // Google ID from JWT
        } catch (e) {
          console.warn('Could not parse auth token:', e);
        }
      }
    } catch (error) {
      console.error('Error getting user ID:', error);
    }
    return 'anonymous'; // Return anonymous instead of fallback ID
  }

  /**
   * Create a new chat session
   */
  static async createSession(sessionId: string, userId?: string | number): Promise<ChatSession> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.warn('Create session request timeout reached after 10 seconds');
        controller.abort();
      }, 10000); // Increased from 5 seconds to 10 seconds
      
      const response = await fetch(`${this.baseUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': '*/*'
        },
        body: JSON.stringify({
          userId: userId || this.getCurrentUserId(),
          sessionId
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('Backend not available, creating offline session:', error);
      // Return a mock session for offline mode
      return {
        id: Date.now(),
        sessionId,
        userId: userId || this.getCurrentUserId(),
        createdAt: new Date().toISOString(),
        messageCount: 0
      };
    }
  }

  /**
   * Load demo itinerary from public file
   */
  private static async loadDemoItinerary(): Promise<any> {
    try {
      const response = await fetch('/Back_res.txt');
      const text = await response.text();
      return JSON.parse(text);
    } catch (error) {
      console.error('Failed to load demo itinerary:', error);
      return null;
    }
  }

  /**
   * Send a message to a session
   */
  static async sendMessage(sessionId: string, message: string, userId?: string | number): Promise<ChatMessage> {
    try {
      // Check if user is requesting demo itinerary
      const normalizedMessage = message.toLowerCase().trim();
      console.log('🔍 Checking message for demo request:', normalizedMessage);
      
      if (normalizedMessage.includes('show demo itinerary') || 
          normalizedMessage.includes('demo itinerary') ||
          normalizedMessage === 'demo' ||
          normalizedMessage.includes('show demo')) {
        
        console.log('✅ Demo request detected! Intercepting and loading demo itinerary...');

        // Load demo payload from public/Back_res.txt and pass it straight through
        const demoPayload = await this.loadDemoItinerary();

        if (demoPayload && demoPayload.response) {
          // Ensure sessionId/timestamp reflect current request
          try {
            demoPayload.response.sessionId = sessionId;
            demoPayload.response.timestamp = new Date().toISOString();
          } catch (e) {
            console.warn('Could not adjust demo payload metadata:', e);
          }

          const demoResponse: ChatMessage = {
            id: Date.now(),
            conversationId: 0,
            sessionId,
            messageType: 'assistant',
            rawData: JSON.stringify(demoPayload),
            timestamp: new Date().toISOString()
          };
          console.log('✅ Returning demo itinerary response with itinerary data.');
          return demoResponse;
        }

        // Fallback: minimal demo message if the file failed to load
        console.warn('⚠️ Demo itinerary file missing or invalid. Falling back to simple message.');
        return {
          id: Date.now(),
          conversationId: 0,
          sessionId,
          messageType: 'assistant',
          rawData: JSON.stringify({
            response: {
              message: "This is a demo response! Here's a sample 4-day trip to Switzerland from America.",
              intent: "trip_planning",
              sessionId: sessionId,
              timestamp: new Date().toISOString(),
              Requirement_options: ["low budget", "medium budget", "high budget"],
              itinerary: undefined
            }
          }),
          timestamp: new Date().toISOString()
        };
      }

      console.log('❌ Not a demo request, proceeding to backend...');

      const controller = new AbortController();
      // Increased timeout to 60 seconds for complex trip planning requests
      const timeoutId = setTimeout(() => {
        console.warn('Request timeout reached after 60 seconds');
        controller.abort();
      }, 600000);
      
      const requestBody = {
        sessionId,
        userId: userId || this.getCurrentUserId(),
        message
      };
      
      console.log('Sending message to backend:', requestBody);
      
      const response = await fetch(`${this.baseUrl}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': '*/*'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Backend error (${response.status}):`, errorText);
        
        // Return a mock response instead of throwing
        return {
          id: Date.now(),
          conversationId: 0,
          sessionId,
          messageType: 'assistant',
          rawData: JSON.stringify({
            error: true,
            message: `Backend error (${response.status}): ${response.statusText}. Please check that the backend server is running on ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'}`,
            timestamp: new Date().toISOString()
          }),
          timestamp: new Date().toISOString()
        };
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to send message:', error);
      
      let errorMessage = 'Sorry, I\'m currently offline. Please try again later.';
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Request timed out after 60 seconds. This might happen for complex trip planning. Please try again with a shorter request or check your internet connection.';
        } else if (error.message.includes('fetch')) {
          errorMessage = `Cannot connect to the backend server. Please ensure the backend is running on ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'}`;
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Network error: Unable to reach the backend server. Please check if the backend is running and accessible.';
        }
      }
      
      // Return a mock error response
      return {
        id: Date.now(),
        conversationId: 0,
        sessionId,
        messageType: 'assistant',
        rawData: JSON.stringify({
          error: true,
          message: errorMessage,
          timestamp: new Date().toISOString()
        }),
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get all conversations for a user
   */
  static async getUserConversations(userId?: string | number): Promise<ChatSession[]> {
    try {
      const uid = userId || this.getCurrentUserId();
      
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.warn('Get conversations request timeout reached after 15 seconds');
        controller.abort();
      }, 15000); // Increased from 5 seconds to 15 seconds
      
      const response = await fetch(`${this.baseUrl}/users/${uid}/conversations`, {
        method: 'GET',
        headers: {
          'Accept': '*/*'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.warn(`Backend responded with ${response.status}: ${response.statusText}`);
        return []; // Return empty array instead of throwing
      }

      return await response.json();
    } catch (error) {
      console.warn('Backend not available, using offline mode:', error);
      return []; // Return empty array when backend is not available
    }
  }

  /**
   * Get messages for a specific session
   */
  static async getSessionMessages(sessionId: string, userId?: string | number): Promise<ChatMessage[]> {
    try {
      const uid = userId || this.getCurrentUserId();
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.warn('Get session messages request timeout reached after 10 seconds');
        controller.abort();
      }, 10000); // Increased from 5 seconds to 10 seconds
      
      const response = await fetch(`${this.baseUrl}/users/${uid}/sessions/${sessionId}/messages`, {
        method: 'GET',
        headers: {
          'Accept': '*/*'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.warn(`Failed to get session messages: ${response.statusText}`);
        return [];
      }

      return await response.json();
    } catch (error) {
      console.warn('Backend not available, using offline mode:', error);
      return [];
    }
  }

  /**
   * Delete a session
   */
  static async deleteSession(sessionId: string, userId?: string | number): Promise<void> {
    const uid = userId || this.getCurrentUserId();
    const response = await fetch(`${this.baseUrl}/users/${uid}/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: {
        'Accept': '*/*'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to delete session: ${response.statusText}`);
    }
  }

  /**
   * Parse raw message data into structured format
   */
  static parseMessage(message: ChatMessage): ParsedMessage {
    let parsedData: any = {};
    let content = '';
    let intent = '';
    let itinerary = undefined;

    try {
      parsedData = JSON.parse(message.rawData);
      
      if (message.messageType === 'user') {
        content = parsedData.message || '';
      } else {
        // Assistant message
        if (parsedData.response) {
          content = parsedData.response.message || '';
          intent = parsedData.response.intent || '';
          itinerary = parsedData.response.itinerary;
        } else if (parsedData.error) {
          content = parsedData.message || 'An error occurred';
        } else {
          content = parsedData.message || '';
        }
      }
    } catch (error) {
      console.error('Error parsing message data:', error);
      content = 'Error parsing message';
    }

    const suggestions = intent === 'trip_planning' ? [
      "Modify this itinerary",
      "Add more activities", 
      "Find cheaper options",
      "Plan another trip"
    ] : [
      "Plan a trip to Japan",
      "Weekend getaway ideas",
      "Budget travel tips",
      "Solo travel destinations"
    ];

    return {
      id: message.id,
      type: message.messageType,
      content,
      timestamp: new Date(message.timestamp),
      intent,
      itinerary,
      suggestions,
      rawData: parsedData
    };
  }

  /**
   * Generate a unique session ID using crypto.randomUUID for better uniqueness
   */
  static generateSessionId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return `session_${crypto.randomUUID()}`;
    }
    // Fallback for environments without crypto.randomUUID
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Format session title from first message
   */
  static formatSessionTitle(firstMessage: string): string {
    if (!firstMessage) return 'New Chat';
    return firstMessage.length > 30 
      ? firstMessage.substring(0, 30) + '...'
      : firstMessage;
  }

  /**
   * Format timestamp for display
   */
  static formatTimestamp(timestamp: Date): string {
    const now = new Date();
    const messageDate = new Date(timestamp);
    const diffMs = now.getTime() - messageDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // Same day
      return messageDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffDays === 1) {
      // Yesterday
      return `Yesterday ${messageDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })}`;
    } else if (diffDays < 7) {
      // This week
      return `${messageDate.toLocaleDateString('en-US', { weekday: 'long' })} ${messageDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })}`;
    } else {
      // Older
      return `${messageDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })}, ${messageDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })}`;
    }
  }
}
