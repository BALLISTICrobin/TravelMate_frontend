import { ItineraryRequest, ItineraryResponse } from './types';

// Prefer Next.js internal proxy to avoid CORS in dev
const INTERNAL_ROUTE = '/api/itinerary';
const EXTERNAL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export class TripAIService {
  static async createItinerary(request: ItineraryRequest): Promise<ItineraryResponse> {
    try {
  const url = typeof window !== 'undefined' ? INTERNAL_ROUTE : `${EXTERNAL_BASE}/api/ai/itinerary`;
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

      const data: ItineraryResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating itinerary:', error);
      throw new Error('Failed to create itinerary. Please try again.');
    }
  }

  // Parse natural language prompt to extract structured data
  static parsePrompt(prompt: string): Partial<ItineraryRequest> {
    const parsed: Partial<ItineraryRequest> = { prompt };

    // Extract duration (days) - more comprehensive patterns
    const dayMatches = prompt.match(/(\d+)\s*[-\s]*(?:days?|day)/i);
    if (dayMatches) {
      parsed.durationDays = parseInt(dayMatches[1], 10);
    }

    // Extract people count - more patterns
    const peopleMatches = prompt.match(/(?:for\s+)?(\d+)\s*(?:people|person|traveler|adult|pax|passenger)/i);
    if (peopleMatches) {
      parsed.peopleCount = parseInt(peopleMatches[1], 10);
    }

    // Extract destination - enhanced pattern matching
    let destination = '';
    
    // Pattern 1: "trip to [destination]"
    let match = prompt.match(/trip\s+to\s+([A-Za-z\s,]+?)(?:\s+for|\s+with|\s*$)/i);
    if (match) destination = match[1].trim();
    
    // Pattern 2: "visit [destination]"
    if (!destination) {
      match = prompt.match(/visit\s+([A-Za-z\s,]+?)(?:\s+for|\s+with|\s*$)/i);
      if (match) destination = match[1].trim();
    }
    
    // Pattern 3: "in [destination]"
    if (!destination) {
      match = prompt.match(/in\s+([A-Za-z\s,]+?)(?:\s+for|\s+with|\s*$)/i);
      if (match) destination = match[1].trim();
    }
    
    // Pattern 4: "[destination] for [duration]"
    if (!destination) {
      match = prompt.match(/([A-Za-z\s,]+?)\s+for\s+\d+/i);
      if (match) destination = match[1].trim();
    }

    if (destination) {
      parsed.destination = destination;
    }

    // Extract date patterns (basic)
    const dateMatches = prompt.match(/(\d{4}-\d{2}-\d{2})/);
    if (dateMatches) {
      parsed.startDate = dateMatches[1];
    }

    // Ensure we have reasonable defaults for required fields
    if (!parsed.durationDays && prompt.includes('7')) parsed.durationDays = 7;
    if (!parsed.durationDays && prompt.includes('5')) parsed.durationDays = 5;
    if (!parsed.peopleCount && prompt.includes('2')) parsed.peopleCount = 2;

    return parsed;
  }
}
