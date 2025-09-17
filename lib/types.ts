// API Types for Trip.AI Backend Integration

// ==================== Authentication Types ====================

export interface User {
  id?: number;
  googleId?: string;
  email?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  createdAt?: string;
  updatedAt?: string;
  isNewUser?: boolean;
  token?: string;
  type?: string;
  userId?: number;
}

export interface AuthResponse {
  id?: number;
  googleId?: string;
  email?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  createdAt?: string;
  updatedAt?: string;
  isNewUser?: boolean;
  token?: string;
  type?: string;
  userId?: number;
}

export interface GoogleAuthRequest {
  googleId: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  profilePicture: string;
  idToken: string;
}

export interface LoginRequest {
  email: string;
  name: string;
  googleId?: string;
}

// ==================== Travel Agent Types ====================

export interface TravelChatRequest {
  message: string;
  sessionId?: string;
}

export interface TravelChatResponse {
  message: string;
  Requirement_options?: string[];
  intent: string;
  sessionId: string;
  timestamp: string;
  itinerary?: NewTravelItinerary;
}

export interface TravelItinerary {
  destination: string;
  duration: string;
  startDate: string;
  endDate: string;
  overview: {
    description: string;
    highlights: string[];
    estimatedBudget: string;
    bestTimeToVisit: string;
  };
  days: TravelDay[];
}

export interface TravelDay {
  day: number;
  date: string;
  title: string;
  items: TravelItem[];
}

export interface TravelItem {
  type: string;
  name: string;
  description: string;
  location: string;
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  duration: string;
  bookingLink?: string;
}

// ==================== New Backend Response Types ====================

export interface NewTravelItinerary {
  overview: {
    start_location: string;
    destination_location: string;
    summary: string;
    duration_days: number;
    people_count: number;
    start_date: string;
    end_date: string;
    image_urls: string[];
    Estimated_overall_cost: number;
  };
  Cities: City[];
}

export interface City {
  travel: {
    from: string;
    to: string;
    estimate_time: number;
    estimate_price: number;
    option: string;
  };
  Accomodation: {
    name: string;
    description: string;
    address: string;
    geocode: {
      latitude: number;
      longitude: number;
    };
    rating: number;
    review_count: number;
    phone: string;
    amenities: string[];
    price: {
      amount: number;
      currency: string;
    };
    guests: number;
    image_urls: string[];
    booking_url: string;
  };
  days: NewItineraryDay[];
}

export interface NewItineraryDay {
  title: string;
  date: string;
  description: string;
  day_number: string;
  activities: Activity[];
}

export interface Activity {
  tag: string;
  title: string;
  description: string;
  minimum_duration: string;
  booking_url: string;
  address: string;
  NumberOfReview: number;
  Ratings: number;
  geocode: {
    latitude: number;
    longitude: number;
  };
  image_urls: string[];
}

// ==================== Image Management Types ====================

export interface ImageData {
  id: number;
  userId: string;
  url: string;
  title: string;
  description: string;
  createdAt: string;
  score?: number;
}

export interface ImageUploadRequest {
  userId: string;
  urls: string[];
  title: string;
  description: string;
}

export interface ImageSearchRequest {
  userId: string;
  query: string;
  limit?: number;
}

export interface ImageSearchResponse {
  images: ImageData[];
  totalResults: number;
  query: string;
  executionTimeMs: number;
}

// ==================== Photobook Types ====================

export interface DayData {
  description: string;
  imageUrls: string[];
}

export interface PhotobookRequest {
  days: Record<string, DayData>;
}

export interface PhotobookResponse {
  status: string;
  message: string;
  results: Record<string, string[]>;
  processingStats: Record<string, {
    imagesProcessed: number;
    processingTimeMs: number;
    layoutsGenerated: number;
  }>;
}

// ==================== Legacy Itinerary Types (kept for backward compatibility) ====================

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
  itinerary?: ItineraryResponse | NewTravelItinerary;
  isLoading?: boolean;
}

// Crime Data Types for NYPD Dataset
export interface CrimeData {
  ARREST_KEY: string;
  ARREST_DATE: string;
  PD_CD: string;
  PD_DESC: string;
  KY_CD: string;
  OFNS_DESC: string;
  LAW_CODE: string;
  LAW_CAT_CD: string;
  ARREST_BORO: string;
  ARREST_PRECINCT: string;
  JURISDICTION_CODE: string;
  AGE_GROUP: string;
  PERP_SEX: string;
  PERP_RACE: string;
  X_COORD_CD: string;
  Y_COORD_CD: string;
  Latitude: number;
  Longitude: number;
  "New Georeferenced Column": string;
}

export interface CrimeFilter {
  crimeType?: string;
  borough?: string;
  ageGroup?: string;
  timePeriod?: string;
  startDate?: string;
  endDate?: string;
}

export interface CrimeStats {
  totalIncidents: number;
  topCrimeTypes: Array<{ type: string; count: number }>;
  boroughBreakdown: Array<{ borough: string; count: number }>;
  timeTrend: Array<{ date: string; count: number }>;
}

// ==================== Blog Types ====================

export interface BlogGenerationRequest {
  tone: string;
  language: string;
  creativity: string;
  user_prompt: string;
  user_images: string[];
}

export interface BlogContent {
  title: string;
  Detail: string;
}

export interface BlogResponse {
  id: number;
  tone: string;
  language: string;
  creativity: string;
  user_id: string;
  blog_content: BlogContent;
  user_prompt: string;
  user_images: string[];
  word_count: number;
  created_at: string;
  updated_at: string;
}

export interface BlogUpdateRequest {
  blog_content: BlogContent;
}
