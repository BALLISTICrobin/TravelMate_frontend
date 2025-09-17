# TravelMate 🌍✈️

[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js-000000.svg?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Built with Spring Boot](https://img.shields.io/badge/Built%20with-Spring%20Boot-6DB33F.svg?style=flat&logo=spring&logoColor=white)](https://spring.io/projects/spring-boot)
[![Built with Python](https://img.shields.io/badge/Built%20with-Python-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)

## 📦 Project Repositories

*(Press `Cmd + Click` on macOS or `Ctrl + Click` on Windows to open the repository links)*

- **Backend (Spring Boot):** [TravelMate_Backend](https://github.com/Roll-no-57/TravelMate_Backend.git)
- **AI Microservices (Python):**
  - **Vlog Generation:** [Vlog-generation-facebook-musicgen-model](https://github.com/BALLISTICrobin/Vlog-generation-facebook-musicgen-model.git)
  - **Disaster Prediction:** [Disaster_prediction](https://github.com/BALLISTICrobin/Disaster_prediction.git)
  - **News Sentiment Analysis:** [news_headlines-_sentiment_analysis](https://github.com/BALLISTICrobin/news_headlines-_sentiment_analysis.git)

## ✨ Overview

TravelMate is a full-stack travel application that integrates a Next.js frontend, Java Spring Boot backend, and AI-powered Python microservices. It provides innovative features for travel planning, content generation, risk analysis, and more. Developed by Niloy Das Robin and Md Mosharaf Hossain Apurbo from Bangladesh University of Engineering and Technology for Therap Javafest 2025.

## 🛠️ Technology Stack

### Frontend

- ⚛️ Next.js, 🚀 React, 📝 TypeScript, 🎨 Tailwind CSS, 🌐 Axios, 📊 Recharts, 📸 React Dropzone

### Backend

- ☕ Spring Boot, 🐘 Java, 🔒 Spring Security, 💾 JPA/Hibernate, ☁️ NeonDB (PostgreSQL), 🔑 JWT

### AI Services

- 🐍 Python, ⚡ FastAPI, 🧠 PyTorch, 🤖 Hugging Face Transformers, 📈 XGBoost, 🧪 Scikit-learn, 🗣️ Sentence Transformers, 🖼️ CLIP, 🔄 ReAct Agent Framework

### Tooling

- 🎬 MoviePy, 📷 OpenCV, 📄 Papaparse, 🚀 Uvicorn, ⚙️ Pydantic, 🖼️ Pillow, 📊 scikit-image, 🔢 NumPy, 🗄️ pgvector

### Cloud / 3rd Party

- ☁️ Cloudinary (Media Storage), 🆔 Google Identity (OAuth), 📰 NewsData.io, 🖼️ ImgBB, 🔍 Serper API, 🤖 Apify, ☀️ Open-Meteo API

## 🏛️ System Architecture

A high-level overview of the application's components:

1. 🖥️ **Frontend (Client)**: A Next.js & TypeScript single-page application handling the user interface, state management, and backend communication.
2. ⚙️ **Core Backend (API Gateway)**: A Spring Boot & Java application serving as the central hub for user authentication, core business logic, and orchestration of AI microservices.
3. 🧠 **AI & External Services**: Independent Python (FastAPI) microservices and third-party APIs (e.g., Cloudinary, NewsData.io) for specialized tasks like video generation, disaster prediction, and sentiment analysis.

## ✨ Features

### 🔒 Secure Authentication Flow

This feature enables secure user login using Google OAuth, ensuring stateless and protected access to the application.

- **Step 1: Frontend Initiation**: The user clicks "Continue with Google." The `use-google-auth.ts` hook handles the client-side Google SDK flow to obtain a Google ID Token.
- **Step 2: Token Transmission**: The frontend sends the Google ID Token to the Spring Boot backend's `/api/auth/google/login` endpoint.
- **Step 3: Backend Verification & JWT Generation**: The `AuthController` verifies the token using Spring Security. On success, it generates a secure, stateless Application JWT.
- **Step 4: Client-Side Storage & UI Update**: The JWT is returned to the client, stored in localStorage via the `GoogleAuthProvider` context, and the UI updates to set `isSignedIn = true`.
- **Step 5: Authorized Requests**: All subsequent requests include the JWT in the Authorization header for seamless, protected access.

This flow ensures robust security with minimal state management.

### 🎥 AI Vlog Generation

An AI-powered service for creating personalized travel vlogs from user-uploaded images and music prompts. It combines image processing, music generation, and video assembly.

#### The AI Service (Core Components)

- **Technology Stack**: Python, FastAPI, Hugging Face Transformers, MoviePy, OpenCV.
- **Core AI Model**: `facebook/musicgen-small` for text-to-music generation.
- **Process**:
  - Receives image URLs and a text prompt (e.g., "upbeat acoustic travel song").
  - Generates a custom .wav audio file using MusicGen.
  - Downloads, resizes, and assembles images into a silent video slideshow with cross-fade transitions using MoviePy and OpenCV.
  - Merges the video and audio into a final .mp4 file.
- **Key Optimization**: The MusicGen model loads into memory once on server startup for efficient, rapid requests.

#### The Full Flow (End-to-End Journey)

- **Step 1: User Initiation**: Logged-in users upload images via React Dropzone and provide a music prompt.
- **Step 2: Frontend to Backend**: On "Create" click, Axios sends images and prompt as multipart/form-data to `/api/media/upload`.
- **Step 3: Media Upload to Cloudinary**: The `VlogGenerationService` uploads images to Cloudinary, storing unique public URLs in NeonDB.
- **Step 4: Backend to FastAPI Service**: Backend forwards Cloudinary URLs and prompt to the AI microservice.
- **Step 5: Vlog Generation & Return**: FastAPI generates the vlog and its URL, passed back via Spring Boot.
- **Step 6: Frontend Display**: UI updates to show the vlog in a video player.

This feature transforms static images into engaging, music-backed videos.

### ⚠️ Disaster Forecaster: Predictive Risk Analysis

A tool for predicting potential disaster risks based on location and date, visualized interactively.

- **Step 1: User Input**: Users select a country and date on the `/disaster_forecaster` page.
- **Step 2: Frontend to Backend Gateway**: Axios sends a POST request with location and date to Spring Boot's `/api/disaster/predict`, forwarded to FastAPI.
- **Step 3: Feature Engineering**: FastAPI transforms categorical data (Country, Region) using LabelEncoder and cyclical data (Month, Day) with sin/cos for seasonality.
- **Step 4: XGBoost Prediction**: Features feed into a pre-trained XGBoost Classifier, outputting probability scores for disaster types.
- **Step 5: Visualization via Recharts**: Probabilities return to the frontend, rendered as an interactive Bar Chart using Recharts.

This helps travelers assess risks like floods or storms for safer planning.

### 📰 News & Sentiment Analysis: Real-time Vibe Check

Aggregates destination-specific news and analyzes sentiment to gauge emotional tone.

- **Step 1: User Selects Country**: Frontend requests news via `/api/news?country=<country_name>`.
- **Step 2: Backend Fetches News**: Spring Boot's `NewsService` calls NewsData.io API for articles.
- **Step 3: Sentiment Analysis Loop**: For each article, backend calls the Sentiment Analysis FastAPI service.
- **Step 4: Zero-Shot Classification**: FastAPI uses `facebook/bart-large-mnli` to score POSITIVE, NEGATIVE, and NEUTRAL hypotheses.
- **Step 5: Aggregation & Return**: Labels are aggregated and sent to the frontend.
- **Step 6: Frontend Display**: UI shows a SentimentBanner and NewsCarousel with individual sentiments.

Provides real-time insights into a destination's "vibe" based on current events.

### 📸 Automated Photobook Generation Service

An AI pipeline that turns raw travel photos into polished photobooks with filtering, clustering, and collage generation.

- **Overview**: Dedicated FastAPI microservice transforms photos into professional photobooks. Includes intelligent filtering, clustering, dynamic collages, and AI-generated covers.
- **Key Features**:
  - Intelligent filtering of suboptimal images.
  - Advanced photo clustering.
  - Dynamic collage generation.
  - AI-generated covers tailored to trip themes.
- **Integration**: Outputs structured JSON with hosted image URLs (via ImgBB) and metadata for backend integration.
- **Technology Stack**: FastAPI, OpenCV, CLIP embeddings, Sentence Transformers.
- **Performance**: 2-5 seconds per image, 2-4GB RAM, horizontally scalable.

#### Photobook Workflow

- User uploads trip images.
- Image filtering (remove blur/similarities).
- Image clustering/grouping.
- Collage creation (treemap-based).
- Caption/description generation.
- Cover page creation.
- Assemble final photobook with descriptions.
- Output JSON with hosted URLs.

#### Image Filtering Algorithms

- **Blur Detection**: Laplacian Variance (low variance = blur).
- **Similarity Detection**: Perceptual Hash + DBSCAN (keeps best quality image).
- **Quality Analytics**: Blur score, resolution, size, aspect ratio.

#### Image Clustering Algorithms

- **Primary**: Sentence Transformers (CLIP-ViT-B-32, 512d embeddings).
- **Fallback**: Visual features (color histograms + texture via LBP).
- **Clustering Methods**: KMeans, DBSCAN.
- **Evaluation Metrics**: Silhouette Score, Elbow Method.

#### Treemap Collage Generator

- **Slice-and-Dice Treemap Algorithm**: Fills canvas without gaps.
- **Layout Strategies**: Balanced, Hierarchy, Equal.
- **Saliency Cropping**: Keeps important regions visible.
- **Canvas**: 1200×1600 px, configurable borders and spacing.

#### SaliencyCropper: Intelligent Focus Detection

- **Spectral Residual Method**: OpenCV-based frequency-domain detection, highlights distinct regions, post-processed with Gaussian blur + Otsu threshold.
- **Fine-Grained Method**: For detailed images, configurable at runtime.
- **Crop Optimization**: Finds largest salient region via contours, applies padding and aspect ratio correction.
- **Crop Modes**: Auto (natural ratio), Square (1:1), Wide/Tall (landscape/portrait).

#### Technical Specs

- Frameworks: FastAPI, Uvicorn, Pydantic.
- CV Libraries: OpenCV, Pillow, scikit-image, NumPy.
- ML Models: Sentence Transformers (CLIP-ViT-B-32), scikit-learn, Torch.

### Travel Blog Generator (ReAct Agent)

Generates structured travel blogs from photos, notes, and itineraries using a ReAct agent.

- **Inputs**: Trip photos, notes, itineraries.
- **ReAct Agent**: Iterative reasoning with Thought → Action → Observation.
- **Tools**:
  - Multimodal Image Analysis (Hugging Face VLM).
  - Web Search (Serper API).
  - Web Scraping (content fetcher).
- **Outputs**:
  - Structured Blog JSON (content + metadata).
  - Polished Markdown Blog (ready to publish).

This automates blog creation with AI-driven insights.

### 💬 Conversational Travel Planning Agent

An interactive agent for planning trips based on user queries and images.

- **Inputs**: User queries + optional images.
- **ReAct Agent**: Iterative reasoning (Thought → Action → Observation).
- **Tools**:
  - Hotel Scraper (Apify TripAdvisor + scrape).
  - Activity Scraper (Apify TripAdvisor + scrape).
  - Image Search (Serper API).
  - Weather Info (Open-Meteo API).
  - Multimodal Analysis (Hugging Face VLM).
  - Web Search & Web Scrape tools.
- **Observations**: Tool outputs refine the agent's response.
- **Outputs**: Structured JSON itinerary + Natural-language summary.

#### Workflow

- User query initiation.
- Agent reasoning loop with tool calls.
- Data aggregation from scrapers/APIs.
- Refinement based on observations.
- Final itinerary generation.

Supports dynamic, conversational trip planning.

### 🔍 Image Search & Embedding Service

Converts images and text into embeddings for similarity search.

- **Overview**: Handles embeddings for image-text similarity.
- **Architecture**:
  - Standard CLIP (OpenCLIP ViT-B/32) for English.
  - Multilingual CLIP (XLM-Roberta + ViT-B/16) for cross-language support.
- **Outputs**: 512-dimensional, L2-normalized vectors.

Enables semantic searches across media.

### 🗺️ Interactive Crime Data Visualization

A dashboard for visualizing crime data to inform travel safety.

- **Interactive Heat Map**: Visualizes crime density (Blue=Low, Red=High).
- **Smart Location Search**: Centers map on searched locations for local patterns.
- **Advanced Filtering**: By crime type, time period, categories.
- **Live Statistics Dashboard**: Real-time stats, top crime types, trends.
- **Responsive Design**: Works on desktop and mobile.
- **Travel Safety Insights**: Identifies safer routes/areas.
- **Data-Driven**: Powered by NYPD dataset, expandable.

Helps users make data-informed safety decisions.

## 🚀 Getting Started

To get TravelMate up and running on your local machine, follow these steps:

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (LTS version recommended)
- **npm** or **pnpm** (package manager)
- **Java Development Kit (JDK)** (version 17 or higher)
- **Maven** or **Gradle** (for Spring Boot backend)
- **Python** (version 3.8 or higher)
- **Docker** (optional, for easier setup of PostgreSQL and FastAPI services)
- **PostgreSQL** (or access to a NeonDB instance)

### Frontend Setup (Next.js)

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Roll-no-57/TravelMate_Frontend.git
   cd TravelMate_Frontend
   ```
2. **Install dependencies:**

   ```bash
   npm install
   # or
   pnpm install
   ```
3. **Set up environment variables:**
   Create a `.env.local` file in the `TravelMate_Frontend` directory with your API keys and configuration.
   (e.g., Google Maps API key, Google OAuth client ID, Backend API URL).
4. **Run the development server:**

   ```bash
   npm run dev
   # or
   pnpm dev
   ```
5. **Open your browser:**
   Navigate to `http://localhost:3000` to see the frontend application.

*(Instructions for Backend and AI Services setup will be provided in their respective repositories.)*

## 🤝 Contributors

- **Niloy Das Robin** (Bangladesh University of Engineering and Technology)
- **Md Mosharaf Hossain Apurbo** (Bangladesh University of Engineering and Technology)

## 🙏 Acknowledgments

- **Therap Javafest 2025** for the opportunity.
- **Google** for Maps, Identity, and Cloud services.
- **Hugging Face** for AI models and transformers.
- **Cloudinary** for media management.
- **Vercel** for potential frontend deployment.

---

Built with ❤️ by the TravelMate team. Transform your travel planning experience today!
