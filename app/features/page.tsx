import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Brain,
  Zap,
  Shield,
  Smartphone,
  Globe,
  Clock,
  MessageSquare,
  Database,
  Palette,
  Code,
  BarChart,
  Users,
} from "lucide-react"

const featureCategories = [
  {
    title: "Core AI Features",
    description: "Advanced artificial intelligence capabilities",
    features: [
      {
        icon: <Brain className="w-6 h-6" />,
        title: "Natural Language Processing",
        description: "Understands context, intent, and nuance in human conversation",
        badge: "Advanced",
      },
      {
        icon: <Zap className="w-6 h-6" />,
        title: "Instant Processing",
        description: "Lightning-fast responses with sub-second query processing",
        badge: "Performance",
      },
      {
        icon: <Database className="w-6 h-6" />,
        title: "Knowledge Integration",
        description: "Access to vast databases and real-time information sources",
        badge: "Comprehensive",
      },
    ],
  },
  {
    title: "User Experience",
    description: "Seamless interaction and accessibility",
    features: [
      {
        icon: <Smartphone className="w-6 h-6" />,
        title: "Cross-Platform Sync",
        description: "Seamless experience across all devices with cloud synchronization",
        badge: "Universal",
      },
      {
        icon: <MessageSquare className="w-6 h-6" />,
        title: "Conversational Interface",
        description: "Natural conversation flow with memory and context retention",
        badge: "Intuitive",
      },
      {
        icon: <Palette className="w-6 h-6" />,
        title: "Customizable Themes",
        description: "Personalize your interface with multiple themes and layouts",
        badge: "Personalized",
      },
    ],
  },
  {
    title: "Security & Privacy",
    description: "Enterprise-grade security and privacy protection",
    features: [
      {
        icon: <Shield className="w-6 h-6" />,
        title: "End-to-End Encryption",
        description: "All conversations and data are encrypted with military-grade security",
        badge: "Secure",
      },
      {
        icon: <Users className="w-6 h-6" />,
        title: "Privacy Controls",
        description: "Granular privacy settings and data retention controls",
        badge: "Private",
      },
      {
        icon: <Clock className="w-6 h-6" />,
        title: "Session Management",
        description: "Advanced session controls with automatic timeout and cleanup",
        badge: "Safe",
      },
    ],
  },
  {
    title: "Developer Tools",
    description: "Advanced capabilities for technical users",
    features: [
      {
        icon: <Code className="w-6 h-6" />,
        title: "API Integration",
        description: "RESTful APIs and webhooks for custom integrations",
        badge: "Developer",
      },
      {
        icon: <BarChart className="w-6 h-6" />,
        title: "Analytics Dashboard",
        description: "Detailed usage analytics and performance insights",
        badge: "Insights",
      },
      {
        icon: <Globe className="w-6 h-6" />,
        title: "Multi-language Support",
        description: "Support for 50+ languages with automatic translation",
        badge: "Global",
      },
    ],
  },
]

const badgeStyles = {
  Advanced: "bg-purple-100 text-purple-800 border-purple-200",
  Performance: "bg-green-100 text-green-800 border-green-200",
  Comprehensive: "bg-blue-100 text-blue-800 border-blue-200",
  Universal: "bg-orange-100 text-orange-800 border-orange-200",
  Intuitive: "bg-pink-100 text-pink-800 border-pink-200",
  Personalized: "bg-indigo-100 text-indigo-800 border-indigo-200",
  Secure: "bg-red-100 text-red-800 border-red-200",
  Private: "bg-gray-100 text-gray-800 border-gray-200",
  Safe: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Developer: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Insights: "bg-cyan-100 text-cyan-800 border-cyan-200",
  Global: "bg-teal-100 text-teal-800 border-teal-200",
}

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">Powerful Features</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover all the advanced capabilities that make Layla the most comprehensive AI assistant available today.
          </p>
        </div>

        {/* Feature Categories */}
        <div className="space-y-16">
          {featureCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="animate-fade-in">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{category.title}</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">{category.description}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {category.features.map((feature, featureIndex) => (
                  <Card key={featureIndex} className="card hover:scale-105 transition-all duration-200">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-teal-100 rounded-lg text-teal-600">{feature.icon}</div>
                        <Badge variant="outline" className={badgeStyles[feature.badge as keyof typeof badgeStyles]}>
                          {feature.badge}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl text-gray-900">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-24 text-center">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 rounded-3xl p-12 text-white">
            <h3 className="text-3xl md:text-4xl font-bold mb-6">Ready to Experience All These Features?</h3>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              Join thousands of users who are already benefiting from Layla's advanced AI capabilities.
            </p>
            <button className="bg-white text-teal-600 font-semibold py-4 px-8 rounded-full hover:bg-gray-100 transition-colors duration-200 shadow-lg hover:shadow-xl">
              Get Started Today
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
