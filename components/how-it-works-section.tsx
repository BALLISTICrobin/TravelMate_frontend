import { Card, CardContent } from "@/components/ui/card"
import { MessageSquare, Search, Sparkles, CheckCircle, Play } from "lucide-react"

const steps = [
  {
    icon: <MessageSquare className="w-12 h-12 text-teal-500" />,
    title: "Tell Us Your Plans",
    description: "Simply describe your travel needs in natural language. Our AI understands context and preferences.",
    step: "01",
  },
  {
    icon: <Search className="w-12 h-12 text-teal-500" />,
    title: "AI Analyzes & Plans",
    description: "We process your request, analyze safety data, and create personalized itineraries with real-time insights.",
    step: "02",
  },
  {
    icon: <Sparkles className="w-12 h-12 text-teal-500" />,
    title: "Generate Smart Content",
    description: "Create photobooks, vlogs, blogs, and get recommendations tailored to your travel style and safety needs.",
    step: "03",
  },
  {
    icon: <CheckCircle className="w-12 h-12 text-teal-500" />,
    title: "Travel & Document",
    description: "Execute your plans with confidence and automatically capture memories with our AI-powered tools.",
    step: "04",
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">How Trip.AI Works</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Four simple steps to transform your travel experience with AI-powered planning and memory creation.
          </p>
        </div>

        {/* Demo Video Section */}
        <div className="mb-20">
          <div className="max-w-4xl mx-auto">
            <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-1">
              <div className="bg-white rounded-xl p-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">See Trip.AI in Action</h3>
                  <p className="text-gray-600">Watch how our AI transforms travel planning and memory creation</p>
                </div>
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                  <iframe
                    src={process.env.NEXT_PUBLIC_YOUTUBE_DEMO_URL || "https://www.youtube.com/embed/dQw4w9WgXcQ"}
                    title="Trip.AI Demo Video"
                    className="w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="card text-center h-full border-2 border-teal-200 hover:border-teal-400 transition-all duration-300 shadow-lg hover:shadow-xl bg-gradient-to-br from-white to-teal-50/30">
                <CardContent className="p-8">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-8 h-8 bg-teal-500 text-white rounded-full flex items-center justify-center font-bold text-sm border-2 border-white shadow-lg">
                      {step.step}
                    </div>
                  </div>

                  <div className="mb-6 flex justify-center">{step.icon}</div>

                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{step.title}</h3>

                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>

              {/* Arrow connector for desktop */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-teal-400 z-10">
                  <div className="w-8 h-8 bg-white border-2 border-teal-200 rounded-full flex items-center justify-center shadow-md">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
