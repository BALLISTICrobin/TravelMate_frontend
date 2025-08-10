// API Types for Trip.AI Backend Integration

export type ItineraryRequest = {
  prompt: string;
  destination?: string;
  durationDays?: number;
  peopleCount?: number;
  startDate?: string; // yyyy-MM-dd
  endDate?: string;   // yyyy-MM-dd
};

export type ItineraryItem = {
  type?: "accommodation" | "activity" | "attraction" | "travel" | "restaurant";
  name?: string;
  description?: string;
  image_url?: string;
  image_urls?: string[];
  booking_link?: string;
  rating?: number;
  price_per_night?: string;
  reviews_count?: number;
  from?: string;
  to?: string;
  mode?: string;
  duration?: string;
};

export type ItineraryDay = {
  day_number: number;
  title?: string;
  date?: string;
  description?: string;
  items?: ItineraryItem[];
};

export type ItineraryOverview = {
  destination?: string;
  duration_days?: number;
  people_count?: number;
  summary?: string;
  start_date?: string;
  end_date?: string;
  image_urls?: string[];
};

export type ItineraryResponse = {
  overview: ItineraryOverview;
  days: ItineraryDay[];
};

// Chat Message Types
export interface ChatMessage {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  suggestions?: string[];
  itinerary?: ItineraryResponse;
  isLoading?: boolean;
}
