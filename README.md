# Trip.AI - Your Intelligent Travel Companion 🌍✈️

Trip.AI is a comprehensive, AI-powered travel planning platform that transforms how you plan, organize, and document your travel experiences. From intelligent itinerary generation to creating stunning photobooks, Trip.AI provides everything you need for memorable journeys.

## 🚀 Features

### 🧠 Core Travel Planning
- **AI Trip Planning**: Advanced AI algorithms create personalized itineraries based on your preferences, budget, and travel style
- **Intelligent Chat Assistant**: Natural language trip planning with contextual understanding
- **Interactive Itinerary Management**: View, edit, and save your travel plans with detailed day-by-day breakdowns
- **Real-time Recommendations**: Get comprehensive travel suggestions in seconds, from flights and hotels to activities and restaurants

### 📸 Memory & Documentation
- **AI Photobook Generator**: Transform your travel memories into stunning AI-generated photobooks with automatic layouts and descriptions
  - Smart filtering to remove blurry and duplicate images
  - Intelligent clustering to group similar images
  - Dynamic collages with advanced treemap algorithms
  - AI-generated covers based on your travel theme
  - Day-wise story pages with automatic narratives

- **AI Vlog Generator**: Automatically create stunning travel vlogs from your photos and videos, complete with AI-powered music that matches the mood

- **Image Search & Management**: Advanced image search capabilities using text, visual similarity, or mixed search modes

### 🗺️ Safety & Navigation Features
- **Interactive Maps**: Explore destinations with immersive maps, route optimization, and local hotspot discoveries
- **Crime Heatmap Analysis**: Real-time safety updates and crime data integration for informed travel decisions
- **Disaster Risk Forecasting**: Plan safer trips by analyzing historical disaster data (1970-2021) to predict potential risks for your destination

### 📝 Content Creation
- **AI Blog Generator**: Create engaging travel blogs with customizable tone, language, and creativity levels
- **Multi-language Support**: Generate content in multiple languages
- **SEO-Optimized Content**: Professional travel blog posts with proper formatting and structure

### 🎨 User Experience
- **Responsive Design**: Beautiful, mobile-first interface that works seamlessly across all devices
- **Google Authentication**: Secure login and personalized experiences
- **Real-time Updates**: Dynamic itinerary adjustments for weather changes, delays, and unexpected opportunities
- **Progressive Web App**: Fast, reliable experience with offline capabilities

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **Framer Motion** - Smooth animations and transitions
- **React Hook Form** - Efficient form handling
- **Zustand** - Lightweight state management

### Key Libraries & Services
- **Google Maps API** - Interactive mapping features
- **Google Authentication** - Secure user management
- **Axios** - HTTP client for API communications
- **React Dropzone** - File upload handling
- **Embla Carousel** - Touch-friendly carousels
- **Recharts** - Data visualization for analytics
- **PapaParse** - CSV data processing
- **React Three Fiber** - 3D graphics (if needed)

### Data & Analytics
- **CSV Data Processing** - Crime and disaster datasets
- **Real-time Health Monitoring** - Backend service status tracking
- **Image Processing** - AI-powered image analysis and optimization

## 📁 Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── chat/              # AI chat interface for trip planning
│   ├── photobook/         # Photobook creation and management
│   ├── vlog_gen/          # Video generation from photos
│   ├── image-search/      # Advanced image search functionality
│   ├── crime-heatmap/     # Safety analysis with crime data
│   ├── disaster_forecaster/ # Disaster risk assessment
│   ├── blog/              # AI blog generation
│   ├── itinerary/         # Detailed itinerary views
│   ├── my-itineraries/    # Saved travel plans
│   └── gallery/           # Image gallery and management
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (Radix-based)
│   ├── auth/             # Authentication components
│   ├── map/              # Map-related components
│   └── image-search/     # Image search specific components
├── lib/                   # Utility functions and API clients
│   ├── api.ts            # Main API service layer
│   ├── types.ts          # TypeScript type definitions
│   ├── photobook-api.ts  # Photobook-specific API functions
│   ├── image-service.ts  # Image management services
│   └── crime-utils.ts    # Crime data processing utilities
├── hooks/                 # Custom React hooks
└── public/               # Static assets and data files
```

## 🎯 Key Features in Detail

### AI-Powered Trip Planning
- Natural language input processing
- Context-aware recommendations
- Budget and preference optimization
- Multi-destination support
- Real-time availability checking

### Smart Photobook Creation
- Automatic photo quality assessment
- Duplicate detection and removal
- Intelligent photo clustering
- Dynamic layout generation
- Themed cover creation
- Multi-day trip organization

### Safety-First Travel
- Historical crime data analysis
- Risk assessment algorithms
- Real-time safety alerts
- Disaster probability forecasting
- Location-based safety scoring

### Content Creation Suite
- AI-powered blog writing
- Video compilation from media
- Social media content generation
- SEO optimization
- Multi-platform sharing

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/Roll-no-57/TravelMate_Frontend.git
   cd TravelMate_Frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory with your API keys and configuration

4. **Run the development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000` to see the application

## 🔧 Configuration

The application requires several environment variables for full functionality:
- Google Maps API key for mapping features
- Google OAuth credentials for authentication
- Backend API URL for AI services
- Image hosting service credentials

## 🤝 Contributing

We welcome contributions! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🌟 Acknowledgments

- **OpenAI** for AI capabilities
- **Google** for Maps and Authentication services
- **Vercel** for hosting and deployment
- **Radix UI** for accessible components
- **Tailwind CSS** for styling system

## 🎥 Demo

Watch our demo video to see Trip.AI in action and learn how to make the most of all features!

---

Built with ❤️ by the Trip.AI team. Transform your travel planning experience today!