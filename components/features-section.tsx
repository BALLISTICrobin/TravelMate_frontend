import { Card, CardContent } from "@/components/ui/card"
import { Zap, Brain, Shield, Smartphone, Globe, Clock } from "lucide-react"

const features = [
  {
    icon: <Brain className="w-8 h-8 text-blue-500" />,
    title: "AI Trip Planning",
    description:
      "Advanced AI algorithms create personalized itineraries based on your preferences, budget, and travel style.",
  },
  {
    icon: <Zap className="w-8 h-8 text-blue-500" />,
    title: "Instant Recommendations",
    description:
      "Get comprehensive travel suggestions in seconds, from flights and hotels to activities and restaurants.",
  },
  {
    icon: <Shield className="w-8 h-8 text-blue-500" />,
    title: "Safe Travel Planning",
    description:
      "Real-time safety updates, crime data integration, and secure booking through trusted travel partners.",
  },
  {
    icon: <Smartphone className="w-8 h-8 text-blue-500" />,
    title: "Mobile Travel Companion",
    description: "Access your itinerary offline, get real-time updates, and navigate with integrated maps.",
  },
  {
    icon: <Globe className="w-8 h-8 text-blue-500" />,
    title: "Global Destinations",
    description: "Comprehensive database of destinations worldwide with local insights and cultural tips.",
  },
  {
    icon: <Clock className="w-8 h-8 text-blue-500" />,
    title: "Real-time Updates",
    description: "Dynamic itinerary adjustments for weather changes, delays, and unexpected opportunities.",
  },
]

export function FeaturesSection() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">Powerful Travel Planning Features</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover what makes Trip.AI the perfect companion for planning and managing your perfect journey.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="card hover:scale-105 transition-transform duration-200">
              <CardContent className="p-8">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
