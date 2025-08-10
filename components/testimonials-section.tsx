import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"
import Image from "next/image"

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Product Manager",
    company: "TechCorp",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
    text: "Layla has completely transformed how I approach daily tasks. The AI understands context better than any tool I've used before.",
  },
  {
    name: "Marcus Rodriguez",
    role: "Creative Director",
    company: "Design Studio",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
    text: "The speed and accuracy are incredible. I can get comprehensive research and planning done in minutes instead of hours.",
  },
  {
    name: "Emily Thompson",
    role: "Entrepreneur",
    company: "StartupXYZ",
    image: "/placeholder.svg?height=60&width=60",
    rating: 5,
    text: "As a busy founder, Layla helps me stay organized and make better decisions. It's like having a personal assistant available 24/7.",
  },
]

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">Loved by Thousands of Users</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            See what people are saying about their experience with Layla AI.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="card">
              <CardContent className="p-8">
                {/* Star Rating */}
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>

                {/* Testimonial Text */}
                <blockquote className="text-gray-700 mb-6 leading-relaxed">"{testimonial.text}"</blockquote>

                {/* Author */}
                <div className="flex items-center">
                  <Image
                    src={testimonial.image || "/placeholder.svg"}
                    alt={testimonial.name}
                    width={48}
                    height={48}
                    className="rounded-full mr-4"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{testimonial.name}</p>
                    <p className="text-gray-500 text-sm">
                      {testimonial.role} at {testimonial.company}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
