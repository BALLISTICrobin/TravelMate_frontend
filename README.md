# Trip.AI Frontend

A modern travel planning application built with Next.js that integrates with the Trip.AI Spring Boot backend to create personalized itineraries using AI.

## Features

- 🤖 **AI-Powered Itinerary Planning** - Get personalized travel plans in seconds
- 🌍 **Smart Destination Recommendations** - Discover amazing places to visit
- 🏨 **Complete Trip Details** - Hotels, restaurants, activities, and transportation
- 📱 **Modern Chat Interface** - Natural conversation with AI travel agent
- 🖼️ **Rich Visual Content** - Beautiful images and interactive displays
- 📅 **Structured Daily Plans** - Day-by-day detailed itineraries

## Quick Start

### Prerequisites
- Node.js 18.18+ or 20+
- pnpm (recommended) or npm
- Trip.AI Backend server running (Spring Boot)

### Installation

1. **Clone and install dependencies:**
```cmd
git clone <repository-url>
cd layla-clone_v5
npm install
```

2. **Configure environment:**
```cmd
copy .env.example .env.local
```
Edit `.env.local` and set:
- NEXT_PUBLIC_API_URL (e.g., http://localhost:8080)
- NEXT_PUBLIC_GEOAPIFY_API_KEY (get one free from geoapify.com)

3. **Start development server:**
```cmd
npm run dev
```

4. **Open in browser:**
   - Navigate to http://localhost:3000
   - The chat interface will be available at http://localhost:3000/chat

## Backend Integration

This frontend connects to the Trip.AI Spring Boot backend. Make sure your backend is running with:

```cmd
# In your backend directory
mvnw.cmd spring-boot:run
```

The backend should be accessible at `http://localhost:8080/api/ai/itinerary`

## Usage

### From Landing Page
1. Enter your travel desires in the search box
2. Click suggestions or type custom queries like:
   - "Plan a 5-day trip to Paris for 2 people"
   - "Weekend getaway to Rome under budget"
   - "Family vacation to Bali for 7 days"
3. You'll automatically navigate to the chat page with your itinerary

### Chat Interface
- Type natural language travel requests
- Get detailed itineraries with:
  - Accommodations with booking links
  - Daily activities and attractions
  - Restaurant recommendations
  - Transportation details
  - Images and ratings
- Use suggestion buttons for quick follow-ups

## Example API Requests

The frontend automatically formats your natural language into structured requests:

```javascript
{
  "prompt": "Plan a 5-day trip to Paris for 2 people",
  "destination": "Paris, France",
  "durationDays": 5,
  "peopleCount": 2,
  "startDate": "2025-08-15"
}
```

## Project Structure

```
app/
├── page.tsx              # Landing page with hero section
├── chat/
│   └── page.tsx          # Main chat interface
├── layout.tsx            # Root layout
└── globals.css           # Global styles

components/
├── hero-section.tsx      # Landing page hero with search
├── itinerary-display.tsx # Rich itinerary display component
├── ui/                   # Shadcn/ui components
└── ...

lib/
├── api.ts               # Backend API integration
├── types.ts             # TypeScript type definitions
└── utils.ts             # Utility functions
```

## Scripts

```cmd
pnpm dev        # Start development server
pnpm build      # Build for production
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:8080` |
| `NEXT_PUBLIC_GEOAPIFY_API_KEY` | Geoapify API key for maps | required |

## Troubleshooting

### Backend Connection Issues
- Ensure Spring Boot backend is running on port 8080
- Check CORS configuration in backend
- Verify API endpoint: `GET http://localhost:8080/api/ai/itinerary`

### Development Issues
- Clear Next.js cache (Windows): `rmdir /s /q .next`
- Reinstall dependencies: `rmdir /s /q node_modules && pnpm install`
- Check browser console for errors


## Technology Stack

- **Framework:** Next.js 15.2.4
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Shadcn/ui
- **Icons:** Lucide React
- **State Management:** React Hooks
- **API:** Fetch API with error handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with the backend integration
5. Submit a pull request

## License

This project is part of the Trip.AI ecosystem for educational and development purposes.
