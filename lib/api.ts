import { 
  ItineraryRequest, 
  ItineraryResponse, 
  AuthResponse, 
  User, 
  ImageUploadRequest,
  ImageSearchRequest,
  ImageSearchResponse,
  PhotobookRequest,
  PhotobookResponse
} from './types';

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';
const INTERNAL_API_BASE = '/api';

// Timeout Configuration
const DEFAULT_TIMEOUT_MS = 600000; // 10 minutes

interface ApiRequestConfig {
  useAuth?: boolean;
  useInternal?: boolean;
  timeoutMs?: number;
}

// Helper function to fetch with timeout
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const finalOptions: RequestInit = {
    ...options,
    signal: controller.signal,
  };

  try {
    const response = await fetch(url, finalOptions);
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

class ApiClient {
  public getHeaders(config: ApiRequestConfig = {}): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (config.useAuth) {
      const user = this.getStoredUser();
      if (user?.token) {
        headers.Authorization = `Bearer ${user.token}`;
      }
    }

    return headers;
  }

  private getStoredUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const stored = localStorage.getItem('tripai_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  private getUrl(endpoint: string, config: ApiRequestConfig = {}): string {
    const base = config.useInternal ? INTERNAL_API_BASE : API_BASE_URL;
    return `${base}${endpoint}`;
  }

  async request<T>(
    endpoint: string, 
    options: RequestInit = {}, 
    config: ApiRequestConfig = {}
  ): Promise<T> {
    const url = this.getUrl(endpoint, config);
    const headers = this.getHeaders(config);
    const timeoutMs = config.timeoutMs || DEFAULT_TIMEOUT_MS;

    const response = await fetchWithTimeout(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    }, timeoutMs);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }
    
    return response.text() as any;
  }
}

export class TripAIService {
  private static api = new ApiClient();

  // ==================== Authentication ====================
  
  static async authenticateWithGoogle(googleData: {
    id: string;
    email: string;
    name: string;
    picture: string;
    given_name: string;
    family_name: string;
    idToken: string;
  }): Promise<AuthResponse> {
    const userData = {
      googleId: googleData.id,
      email: googleData.email,
      name: googleData.name,
      firstName: googleData.given_name,
      lastName: googleData.family_name,
      profilePicture: googleData.picture,
      idToken: googleData.idToken
    };

    // Use internal route for Google auth to avoid CORS
    const response = await this.api.request<AuthResponse>(
      '/auth/google',
      { method: 'POST', body: JSON.stringify(userData) },
      { useInternal: true }
    );

    // Store user data locally
    if (typeof window !== 'undefined' && response.token) {
      localStorage.setItem('tripai_user', JSON.stringify(response));
    }

    return response;
  }

  static async loginWithEmail(email: string, name: string, googleId?: string): Promise<AuthResponse> {
    const response = await this.api.request<AuthResponse>(
      '/api/auth/login',
      { 
        method: 'POST', 
        body: JSON.stringify({ email, name, googleId }) 
      }
    );

    if (typeof window !== 'undefined' && response.token) {
      localStorage.setItem('tripai_user', JSON.stringify(response));
    }

    return response;
  }

  static async validateToken(): Promise<AuthResponse | null> {
    try {
      return await this.api.request<AuthResponse>(
        '/api/auth/validate',
        { method: 'GET' },
        { useAuth: true }
      );
    } catch {
      // Clear invalid token
      if (typeof window !== 'undefined') {
        localStorage.removeItem('tripai_user');
      }
      return null;
    }
  }

  static async logout(): Promise<void> {
    try {
      await this.api.request(
        '/api/auth/logout',
        { method: 'POST' },
        { useAuth: true }
      );
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('tripai_user');
      }
    }
  }

  // ==================== Travel Agent ====================

  static async chat(request: { message: string; sessionId?: string }): Promise<any> {
    try {
      // Use internal route for travel agent chat
      const url = typeof window !== 'undefined' ? '/api/travel-agent/chat' : `${API_BASE_URL}/api/travel-agent/chat`;
      
      const response = await fetchWithTimeout(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.api.getHeaders({ useAuth: true }),
        },
        body: JSON.stringify(request),
      }, DEFAULT_TIMEOUT_MS); // 10 minutes timeout

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in chat:', error);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out. The travel planning service is taking longer than expected. Please try again.');
      }
      throw new Error('Failed to chat with travel agent. Please try again.');
    }
  }

  static async getTravelAgentHealth(): Promise<string> {
    return this.api.request<string>('/api/travel-agent/health', { method: 'GET' });
  }

  // ==================== Image Management ====================

  static async uploadImages(request: ImageUploadRequest): Promise<any[]> {
    return this.api.request<any[]>(
      '/api/images',
      { method: 'POST', body: JSON.stringify(request) },
      { useAuth: true }
    );
  }

  static async getUserImages(userId: string): Promise<any[]> {
    return this.api.request<any[]>(
      `/api/images/user/${userId}`,
      { method: 'GET' },
      { useAuth: true }
    );
  }

  // ==================== Image Search ====================

  static async searchByText(request: ImageSearchRequest): Promise<ImageSearchResponse> {
    return this.api.request<ImageSearchResponse>(
      '/api/search/text',
      { method: 'POST', body: JSON.stringify(request) },
      { useAuth: true }
    );
  }

  static async searchByImage(request: { userId: string; url: string; limit?: number }): Promise<ImageSearchResponse> {
    return this.api.request<ImageSearchResponse>(
      '/api/search/image',
      { method: 'POST', body: JSON.stringify(request) },
      { useAuth: true }
    );
  }

  static async searchMixed(request: {
    userId: string;
    query: string;
    url: string;
    textWeight?: number;
    imageWeight?: number;
    limit?: number;
  }): Promise<ImageSearchResponse> {
    return this.api.request<ImageSearchResponse>(
      '/api/search/mixed',
      { method: 'POST', body: JSON.stringify(request) },
      { useAuth: true }
    );
  }

  // ==================== Photobook Generation ====================

  static async processPhotobook(request: PhotobookRequest): Promise<PhotobookResponse> {
    return this.api.request<PhotobookResponse>(
      '/api/photobook/process',
      { method: 'POST', body: JSON.stringify(request) },
      { useAuth: true }
    );
  }

  static async getPhotobookHealth(): Promise<any> {
    return this.api.request('/api/photobook/health', { method: 'GET' });
  }

  // ==================== Health Checks ====================

  static async getApplicationHealth(): Promise<{ status: string; timestamp: number }> {
    return this.api.request('/api/health', { method: 'GET' });
  }

  static async getEmbeddingServiceHealth(): Promise<{
    embedding_service_healthy: boolean;
    status: string;
    timestamp: number;
  }> {
    return this.api.request('/api/health/embedding-service', { method: 'GET' });
  }

  // ==================== Itinerary Management ====================

  static async saveItinerary(
    itineraryData: any,
    userId: string,
    context?: { messageId?: string; sessionId?: string; conversationId?: string; message?: string }
  ): Promise<any> {
    // Build a stable overview message so backend can store overviewMessage consistently
    const buildOverviewMessage = (data: any): string => {
      try {
        // Support both new and legacy formats
        const isNew = !!data?.overview && !!data?.Cities;
        const ov = isNew ? data.overview : (data?.overview || {});
        const dest = ov.destination_location || ov.destination || 'your trip';
        const duration = ov.duration_days || (Array.isArray(data?.days) ? data.days.length : undefined) || 1;
        const start = ov.start_date;
        const end = ov.end_date;
        const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : undefined);
        const startFmt = fmt(start);
        const endFmt = fmt(end);
        let datePart = '';
        if (startFmt && endFmt) {
          if (startFmt === endFmt) datePart = `The trip starts and ends on ${startFmt}.`;
          else datePart = `The trip runs from ${startFmt} to ${endFmt}.`;
        }
        return `Okay, I have created a ${duration}-day trip to ${dest} for you. ${datePart}`.trim();
      } catch {
        return 'Okay, I have created a trip itinerary for you.';
      }
    };

    const sessionId = context?.sessionId || (typeof window !== 'undefined' ? sessionStorage.getItem('activeSessionId') || undefined : undefined);
    const messageId = context?.messageId || `msg_${Date.now()}`;
    const conversationId = context?.conversationId || sessionId || `conv_${Date.now()}`;

    // Ensure the backend receives the exact expected response wrapper shape
    const responseWrapper = {
      message: context?.message || buildOverviewMessage(itineraryData),
      Requirement_options: ["low budget", "medium budget", "high budget"],
      intent: 'trip_planning',
      sessionId: sessionId || 'session_default',
      timestamp: new Date().toISOString(),
      itinerary: itineraryData
    };

    const payload = {
      userId: userId,
      metadata: {
        message_id: messageId,
        conversation_id: String(conversationId),
        timestamp: new Date().toISOString()
      },
      response: responseWrapper
    };

    return this.api.request<any>(
      '/api/conversational-agent/save-itinerary',
      { method: 'POST', body: JSON.stringify(payload) },
      { useAuth: true }
    );
  }

  static async getUserItineraries(userId: string): Promise<any[]> {
    return this.api.request<any[]>(
      `/api/conversational-agent/user/${userId}/itineraries`,
      { method: 'GET' },
      { useAuth: true }
    );
  }

  static async searchItineraries(userId: string, query: string, limit: number = 10, globalSearch: boolean = false): Promise<any[]> {
    return this.api.request<any[]>(
      '/api/conversational-agent/search-itineraries',
      { 
        method: 'POST', 
        body: JSON.stringify({ userId, query, limit, globalSearch }) 
      },
      { useAuth: true }
    );
  }

  // ==================== Utility Methods ====================

  static getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const stored = localStorage.getItem('tripai_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    const user = this.getCurrentUser();
    return !!(user?.token);
  }

  static clearAuthData(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('tripai_user');
    }
  }
}
