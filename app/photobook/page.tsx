"use client"

import React from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Camera, Sparkles, Filter, Layers, Layout, BookOpen, Wand2, ArrowRight, CheckCircle } from "lucide-react"
import { Footer } from "@/components/footer"
// Removed ProtectedRoute for development
// import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

const features = [
  {
    id: 1,
    title: "Smart Filtering",
    description: "Automatically removes blurry and duplicate images using advanced AI algorithms, ensuring only your best memories make it to the photobook.",
    icon: Filter,
    image: "https://i.ibb.co/jk7ZQXwY/Funnel-or-filter-icon-with-photos-flowing-through-bright-blue-background-travel-photos-being-sorted.jpg",
    gradient: "from-blue-500 to-cyan-500",
    bgGradient: "from-blue-50 to-cyan-50"
  },
  {
    id: 2,
    title: "Intelligent Clustering",
    description: "Groups similar images together to create compelling storylines, making it easier to organize your travel memories chronologically.",
    icon: Layers,
    image: "https://i.ibb.co/ZpsDr58S/Chat-GPT-Image-Aug-18-2025-10-29-58-AM.png",
    gradient: "from-purple-500 to-pink-500",
    bgGradient: "from-purple-50 to-pink-50"
  },
  {
    id: 3,
    title: "Dynamic Collages",
    description: "Uses advanced treemap algorithms to arrange themed photos (food, landmarks, activities) into beautiful, balanced compositions.",
    icon: Layout,
    image: "https://i.ibb.co/hFNxTQkR/Beautiful-photo-collage-arrangement-teal-and-green-gradient-background-multiple-travel-photos-artist.jpg",
    gradient: "from-emerald-500 to-teal-500",
    bgGradient: "from-emerald-50 to-teal-50"
  },
  {
    id: 4,
    title: "AI-Generated Covers",
    description: "Creates stunning front and back covers based on your travel theme, destination, and key moments from your journey.",
    icon: BookOpen,
    image: "https://i.ibb.co/KcngQLJw/Elegant-photo-book-cover-design-concept-warm-orange-gradient-background-travel-destination-imagery-p.jpg",
    gradient: "from-orange-500 to-red-500",
    bgGradient: "from-orange-50 to-red-50"
  },
  {
    id: 5,
    title: "Day-wise Story Pages",
    description: "Generates descriptive pages for each day of your trip with AI-powered captions that capture the essence of your adventures.",
    icon: Wand2,
    image: "https://i.ibb.co/35p9pw2p/Open-travel-journal-spread-left-page-with-elegant-italic-handwritten-style-text-lines-and-descriptio.jpg",
    gradient: "from-indigo-500 to-purple-500",
    bgGradient: "from-indigo-50 to-purple-50"
  }
]

const FeatureSection = ({ feature, index }: { feature: any, index: number }) => {
  const isEven = index % 2 === 0
  
  return (
    <motion.div
      initial={{ opacity: 0, x: isEven ? -100 : 100 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 lg:gap-20 py-16`}
    >
      {/* Content */}
      <div className="flex-1 space-y-6">
        <div className="flex items-center space-x-4">
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} p-4 shadow-lg`}>
            <feature.icon className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-500">Feature {feature.id}</span>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
        </div>
        
        <h3 className="text-3xl lg:text-4xl font-bold text-gray-900">
          {feature.title}
        </h3>
        
        <p className="text-lg text-gray-600 leading-relaxed">
          {feature.description}
        </p>
        
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-flex"
        >
          <Button
            variant="outline"
            className="group border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300"
          >
            Learn More
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </motion.div>
      </div>

      {/* Image/Illustration */}
      <div className="flex-1">
        <motion.div
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.3 }}
          className={`relative rounded-3xl bg-gradient-to-br ${feature.bgGradient} p-8 shadow-2xl`}
        >
          <div className="aspect-video bg-white/50 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20 overflow-hidden">
            {feature.image && feature.image !== "/placeholder.svg" ? (
              <div className="relative w-full h-full">
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  className="object-cover rounded-2xl"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            ) : (
              <feature.icon className={`w-24 h-24 text-transparent bg-gradient-to-br ${feature.gradient} bg-clip-text`} />
            )}
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-blue-500" />
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

function PhotobookPageContent() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-blue-50">
        {/* Background Decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              {/* Hero Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-6 py-3 rounded-full text-sm font-medium"
              >
                <Camera className="w-4 h-4" />
                <span>AI-Powered Photobook Creation</span>
                <Sparkles className="w-4 h-4" />
              </motion.div>

              {/* Main Headline */}
              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight">
                Create Stunning{" "}
                <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                  Photobooks
                </span>{" "}
                from Your Travel Memories
              </h1>

              {/* Subtitle */}
              <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
                Transform your travel photos into beautifully crafted photobooks with AI-powered organization, 
                smart filtering, and automatic storytelling.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={() => router.push('/create-photobook')}
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 hover:from-blue-600 hover:via-purple-600 hover:to-cyan-600 text-white px-12 py-6 text-lg font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
                  >
                    <Camera className="w-6 h-6 mr-3" />
                    Create Photobook
                  </Button>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-700 px-12 py-6 text-lg font-semibold rounded-2xl transition-all duration-300"
                  >
                    View Examples
                  </Button>
                </motion.div>
              </div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-12"
              >
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">10K+</div>
                  <div className="text-gray-600">Photobooks Created</div>
                </div>
                <div className="hidden sm:block w-px h-12 bg-gray-300"></div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">500K+</div>
                  <div className="text-gray-600">Photos Processed</div>
                </div>
                <div className="hidden sm:block w-px h-12 bg-gray-300"></div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">98%</div>
                  <div className="text-gray-600">Satisfaction Rate</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Powered by Advanced{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI Technology
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our intelligent algorithms handle the complex work of organizing, filtering, and designing 
              your photobook, so you can focus on reliving your memories.
            </p>
          </motion.div>

          {/* Features List */}
          <div className="space-y-8">
            {features.map((feature, index) => (
              <FeatureSection key={feature.id} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900">
              Ready to Create Your{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Masterpiece?
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Join thousands of travelers who have transformed their memories into beautiful photobooks.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={() => router.push('/create-photobook')}
                size="lg"
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 hover:from-blue-600 hover:via-purple-600 hover:to-cyan-600 text-white px-12 py-6 text-xl font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                <Camera className="w-6 h-6 mr-3" />
                Start Creating Now
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default function PhotobookPage() {
  // Removed ProtectedRoute wrapper for development
  return <PhotobookPageContent />
}
