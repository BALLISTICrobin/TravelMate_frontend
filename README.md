# TravelMate 🌍✈️

[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js-000000.svg?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Built with Spring Boot](https://img.shields.io/badge/Built%20with-Spring%20Boot-6DB33F.svg?style=flat&logo=spring&logoColor=white)](https://spring.io/projects/spring-boot)
[![Built with Python](https://img.shields.io/badge/Built%20with-Python-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)

## 📦 Project Repositories

*(Press `Cmd + Click` on macOS or `Ctrl + Click` on Windows to open repository links)*

- **Frontend (Next.js):** [TravelMate_Frontend](https://github.com/Roll-no-57/TravelMate_Frontend.git) `[Vercel]`
- **Backend (Spring Boot):** [TravelMate_Backend](https://github.com/Roll-no-57/TravelMate_Backend.git) `[Render.com]`
- **API Documentation:** [Swagger UI](https://travelmate-backend-n87q.onrender.com/swagger-ui/index.html#/) `[Interactive API Docs]`

## 📋 Documentation

- **Project Presentation:** [TravelMate Presentation](https://drive.google.com/file/d/1lmVdzhYtQHo8iSAoZpoFy8l1d60RVMmO/view?usp=sharing)

### AI Microservices (Python)

- **Vlog Generation:** [Vlog-generation-facebook-musicgen-model](https://github.com/BALLISTICrobin/Vlog-generation-facebook-musicgen-model.git) `[Hugging Face Space]`
- **Disaster Prediction:** [Disaster_prediction](https://github.com/BALLISTICrobin/Disaster_prediction.git) `[Hugging Face Space]`
- **News Sentiment Analysis:** [news_headlines-_sentiment_analysis](https://github.com/BALLISTICrobin/news_headlines-_sentiment_analysis.git) `[Hugging Face Space]`
- **Travel Planning Agent:** [Travel_planner_agent](https://github.com/Roll-no-57/Travel_planner_agent.git) `[Google Cloud]`
- **Automated Photobook:** [Automated_Photobook_Generation](https://github.com/Roll-no-57/Automated_Photobook_Generation.git) `[Google Cloud]`
- **Image & Text Embedder:** [CLIP-Text-and-Image-Embedder](https://github.com/Roll-no-57/CLIP-Text-and-Image-Embedder.git) `[Google Cloud]`
- **Weather Agent:** [Weather_Agent](https://github.com/Roll-no-57/Weather_Agent.git) `[Render.com]`

## ✨ Overview

TravelMate is an AI-powered travel companion that transforms how you plan, document, and experience your journeys. Built with Next.js, Spring Boot, and Python microservices, it offers intelligent travel planning, automated content creation, and real-time risk assessment.

**Developed by:** Niloy Das Robin & Md Mosharaf Hossain Apurbo (BUET) for Therap Javafest 2025

## 🏛️ System Architecture

<img src="https://github.com/Roll-no-57/TravelMate_Frontend/blob/main/System_Architecture.svg" >


## 🛠️ Technology Stack

**Frontend:** Next.js, React, TypeScript, Tailwind CSS
**Backend:** Spring Boot, PostgreSQL ([NeonDB](https://neon.tech/)), JWT Authentication
**AI Services:** Python, FastAPI, PyTorch, Hugging Face Transformers, XGBoost
**Cloud:** [Cloudinary](https://cloudinary.com/), Google OAuth, [NewsData.io](https://newsdata.io/), Serper API, Open-Meteo

## 🚀 Core Features

### 🔒 Secure Authentication

- Google OAuth integration with JWT-based session management
- Stateless authentication for secure, scalable access

### 🎥 AI Vlog Generation

- **What it does:** Transforms your travel photos into cinematic vlogs with custom background music.
- **Speciality:** Utilizes Facebook's MusicGen model to generate unique, text-prompted soundtracks, creating a video slideshow with smooth transitions from your images.
- **How this eases life of a traveller:** Effortlessly creates professional-looking travel vlogs from photos, saving hours of manual video editing and providing a beautiful, shareable memory of the trip.

### ⚠️ Disaster Risk Forecaster

- **What it does:** Predicts potential natural disaster risks (like floods, storms, and wildfires) for any travel destination and date.
- **Speciality:** Provides interactive risk visualizations and probability scores for different disaster types based on historical data.
- **How this eases life of a traveller:** Allows travelers to make informed decisions about where and when to travel, enhancing safety by avoiding high-risk areas and periods.

### 📰 News Sentiment Analysis

- **What it does:** Analyzes the emotional tone of real-time news headlines for any travel destination.
- **Speciality:** Aggregates current news and performs sentiment analysis (Positive, Negative, Neutral) to provide a snapshot of the local situation.
- **How this eases life of a traveller:** Helps travelers gauge the "vibe" of a destination, providing crucial insights into local events or social climate, allowing them to avoid potential disruptions or safety concerns.

### 📸 Automated Photobook Creator

- **What it does:** Converts raw travel photos into professional photobooks
- **Features:**
  - Intelligent photo filtering (removes blurry/duplicate images)
  - Smart photo clustering and grouping
  - Dynamic collage generation with treemap layouts
  - AI-generated captions and cover pages
- **Output:** Professional photobook with hosted URLs and metadata

### 💬 Conversational Travel Planner

- **What it does:** Interactive AI agent for personalized trip planning
- **Capabilities:**
  - Natural language travel queries
  - Hotel and activity recommendations
  - Weather forecasts and local insights
  - Image-based destination recognition
- **Powered by:** ReAct agent framework with multiple specialized tools

### 📝 Travel Blog Generator

- **What it does:** Creates structured travel blogs from your photos and notes
- **Features:**
  - Multimodal content analysis
  - Web research for destination context
  - Professional blog formatting
- **Output:** Publication-ready markdown blogs with rich content

### 🗺️ Crime Data Visualization

- **What it does:** Interactive safety dashboard with crime data visualization
- **Features:**
  - Heat maps showing crime density
  - Location-based safety insights
  - Filtering by crime type and time period
  - Travel route safety recommendations

### 🔍 Semantic Search

- **What it does:** Advanced image and text similarity search
- **Features:**
  - CLIP-based embeddings for visual search
  - Multilingual support for cross-language queries
  - 512-dimensional vector similarity matching

### Deployment Infrastructure

- **Frontend:** Vercel (Next.js)
- **Backend:** Render.com (Spring Boot)
- **AI Services:**
  - Google Cloud: Travel Agent, Photobook, Embedder
  - Hugging Face: Vlog, Disaster, News Sentiment
  - Render.com: Weather Agent

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS), Java 17+, Python 3.8+
- PostgreSQL or NeonDB access
- API keys for Google OAuth, Cloudinary, NewsData.io

### Quick Start

1. **Frontend Setup**

   ```bash
   git clone https://github.com/Roll-no-57/TravelMate_Frontend.git
   cd TravelMate_Frontend
   npm install
   npm run dev
   ```
2. **Backend Setup**

   ```bash
   git clone https://github.com/Roll-no-57/TravelMate_Backend.git
   cd TravelMate_Backend
   # Configure application.yml with your database and API keys
   ./mvnw spring-boot:run
   ```
3. **AI Services Setup**

   - Clone and run individual Python microservices as needed
   - Each service runs independently on different ports
   - Configure environment variables for API keys

## 🎯 Use Cases

- **Travel Planning:** Get personalized itineraries through conversational AI
- **Content Creation:** Transform photos into vlogs and professional photobooks
- **Risk Assessment:** Make informed decisions with disaster predictions and crime data
- **Documentation:** Generate travel blogs automatically from your experiences
- **Discovery:** Find destinations through semantic image search

## 🤝 Contributors

- **Niloy Das Robin** (Bangladesh University of Engineering and Technology)
- **Md Mosharaf Hossain Apurbo** (Bangladesh University of Engineering and Technology)

---

**Transform your travel experience with AI-powered intelligence. Plan smarter, create better, travel safer.** 🌟
