"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { Footer } from "@/components/footer"
import { StickyChat } from "@/components/sticky-chat"

export default function HomePage() {
  const { toast } = useToast()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Check if user was redirected here due to authentication requirement
    if (searchParams.get('login') === 'required') {
      toast({
        title: "Login Required",
        description: "Please sign in to access this feature.",
        variant: "destructive"
      })
    }
  }, [searchParams, toast])

  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <Footer />
      <StickyChat />
    </>
  )
}
