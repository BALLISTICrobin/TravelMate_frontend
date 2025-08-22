import { ItineraryRequest, ItineraryResponse } from './types';

// Prefer Next.js internal proxy to avoid CORS in dev
const INTERNAL_ROUTE = '/api/travel-agent/chat';
const EXTERNAL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export class TripAIService {
  static async chat(request: { message: string; sessionId?: string }): Promise<any> {
    try {
      const url = typeof window !== 'undefined' ? INTERNAL_ROUTE : `${EXTERNAL_BASE}/api/travel-agent/chat`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error in chat:', error);
      throw new Error('Failed to chat with travel agent. Please try again.');
    }
  }
}
