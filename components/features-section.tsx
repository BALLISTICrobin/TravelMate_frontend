import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Zap, Brain, Shield, Globe, Clock, Sparkles, Camera, Map, Users, Video, CloudDrizzle, Newspaper } from "lucide-react"

const features = [
  {
    icon: <Brain className="w-8 h-8" />,
    title: "AI Trip Planning",
    description: "Advanced AI algorithms create personalized itineraries based on your preferences, budget, and travel style.",
    gradient: "from-blue-500 to-cyan-500",
    bgGradient: "from-blue-50 to-cyan-50",
    category: "AI Powered"
  },
  {
    icon: <Zap className="w-8 h-8" />,
    title: "Instant Recommendations",
    description: "Get comprehensive travel suggestions in seconds, from flights and hotels to activities and restaurants.",
    gradient: "from-purple-500 to-pink-500",
    bgGradient: "from-purple-50 to-pink-50",
    category: "Lightning Fast"
  },
  {
    icon: <Camera className="w-8 h-8" />,
    title: "AI Photobooks",
    description: "Transform your travel memories into stunning AI-generated photobooks with automatic layouts and descriptions.",
    gradient: "from-emerald-500 to-teal-500",
    bgGradient: "from-emerald-50 to-teal-50",
    category: "Creative"
  },
  {
    icon: <Map className="w-8 h-8" />,
    title: "Interactive Maps",
    description: "Explore destinations with immersive maps, route optimization, and local hotspot discoveries.",
    gradient: "from-orange-500 to-red-500",
    bgGradient: "from-orange-50 to-red-50",
    category: "Navigation"
  },
  {
    icon: <Shield className="w-8 h-8" />,
    title: "Safe Travel Planning",
    description: "Real-time safety updates, crime data integration, and secure booking through trusted travel partners.",
    gradient: "from-indigo-500 to-blue-500",
    bgGradient: "from-indigo-50 to-blue-50",
    category: "Security"
  },
  {
    icon: <Globe className="w-8 h-8" />,
    title: "Global Destinations",
    description: "Comprehensive database of destinations worldwide with local insights and cultural tips.",
    gradient: "from-rose-500 to-pink-500",
    bgGradient: "from-rose-50 to-pink-50",
    category: "Worldwide"
  },
  {
    icon: <Users className="w-8 h-8" />,
    title: "Group Travel",
    description: "Coordinate group trips with shared itineraries, expense splitting, and collaborative planning tools.",
    gradient: "from-violet-500 to-purple-500",
    bgGradient: "from-violet-50 to-purple-50",
    category: "Collaboration"
  },
  {
    icon: <Sparkles className="w-8 h-8" />,
    title: "Smart Suggestions",
    description: "AI-powered recommendations that learn from your preferences and adapt to your travel style.",
    gradient: "from-yellow-500 to-orange-500",
    bgGradient: "from-yellow-50 to-orange-50",
    category: "Personalized"
  },
  {
    icon: <Clock className="w-8 h-8" />,
    title: "Real-time Updates",
    description: "Dynamic itinerary adjustments for weather changes, delays, and unexpected opportunities.",
    gradient: "from-teal-500 to-cyan-500",
    bgGradient: "from-teal-50 to-cyan-50",
    category: "Live Updates"
  },
  {
    icon: <Video className="w-8 h-8" />,
    title: "AI Vlog Generator",
    description: "Automatically create stunning travel vlogs from your photos and videos, complete with AI-powered music that matches the mood.",
    gradient: "from-red-500 to-orange-500",
    bgGradient: "from-red-50 to-orange-50",
    category: "Creative"
  },
  {
    icon: <CloudDrizzle className="w-8 h-8" />,
    title: "Disaster Risk Forecast",
    description: "Plan safer trips by analyzing historical disaster data (1970-2021) to predict potential risks for your destination.",
    gradient: "from-sky-500 to-blue-500",
    bgGradient: "from-sky-50 to-blue-50",
    category: "Safety"
  },
  {
    icon: <Newspaper className="w-8 h-8" />,
    title: "News & Sentiment Analysis",
    description: "Reveals a destination's 'vibe' via real-time news tone, helping you make informed decisions and avoid potential disruptions.",
    gradient: "from-amber-500 to-yellow-500",
    bgGradient: "from-amber-50 to-yellow-50",
    category: "Insights"
  },
]

export function FeaturesSection() {
  return (
    <section className="py-24 bg-gradient-to-br from-gray-50 via-white to-blue-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 px-6 py-2 text-sm font-medium bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-700 border-blue-200/50">
            Powerful Features
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent mb-6">
            Everything You Need for
            <br />
            <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
              Perfect Travel Planning
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover advanced AI-powered features that make travel planning effortless, personalized, and unforgettable.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className={`group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-gradient-to-br ${feature.bgGradient} backdrop-blur-sm`}
            >
              <CardContent className="p-8 relative">
                {/* Category Badge */}
                <Badge
                  variant="secondary"
                  className={`absolute top-4 right-4 text-xs font-medium bg-gradient-to-r ${feature.gradient} text-white border-0`}
                >
                  {feature.category}
                </Badge>

                {/* Icon with Gradient Background */}
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} p-4 mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover Gradient Effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center justify-center p-8 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl border border-blue-200/50 backdrop-blur-sm">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Ready to Experience the Future of Travel?</h3>
              <p className="text-gray-600 mb-6">Join thousands of travelers who trust Trip.AI for their perfect journeys.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  Start Planning Now
                </button>
                <button className="px-8 py-4 bg-white/80 text-gray-700 font-semibold rounded-2xl border border-gray-200 hover:bg-white hover:shadow-lg transition-all duration-300">
                  Watch Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
