import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))

  const sampleMarkdown = `# Exploring the Hidden Gems of Barcelona: A Complete Travel Guide

Barcelona, the vibrant capital of Catalonia, is a city where centuries-old Gothic architecture meets cutting-edge modernist masterpieces. From the whimsical designs of Antoni Gaudí to the bustling energy of Las Ramblas, this Mediterranean jewel offers an unforgettable experience for every type of traveler.

![Scenic View](https://picsum.photos/id/237/200/300)

## Why Barcelona Should Be on Your Travel List

Barcelona perfectly balances rich history with contemporary culture. The city boasts stunning beaches, world-class museums, incredible cuisine, and some of the most unique architecture in the world. Whether you're an art enthusiast, food lover, history buff, or beach explorer, Barcelona has something special waiting for you.

## Must-Visit Attractions

### 1. Sagrada Familia
Gaudí's unfinished masterpiece is Barcelona's most iconic landmark. This extraordinary basilica has been under construction for over 140 years and continues to evolve. Book tickets in advance to avoid long queues.

### 2. Park Güell
Another Gaudí creation, this colorful park offers panoramic views of the city. The mosaic work and organic architecture make it feel like stepping into a fairy tale.

### 3. Gothic Quarter (Barri Gòtic)
Wander through narrow medieval streets filled with shops, bars, and historic buildings. Don't miss the Barcelona Cathedral and Plaça del Rei.

### 4. Las Ramblas
The famous pedestrian street stretches from Plaça de Catalunya to the waterfront. Perfect for people-watching and street performances.

## Culinary Delights

Barcelona's food scene is legendary. Start your day with **café con leche** and **pan con tomate**. For lunch, try authentic **paella** (but avoid tourist traps on Las Ramblas). In the evening, explore tapas bars in the Born neighborhood.

### Local Specialties to Try:
- **Jamón Ibérico** - Premium cured ham
- **Patatas Bravas** - Spicy potatoes with aioli
- **Crema Catalana** - Local version of crème brûlée
- **Cava** - Catalonian sparkling wine

## Best Time to Visit

The ideal time to visit Barcelona is during late spring (April-May) or early fall (September-October) when the weather is pleasant and crowds are manageable. Summer can be hot and crowded, while winter is mild but some beach activities may be limited.

## Getting Around

Barcelona has an excellent public transportation system:
- **Metro**: Fast and efficient, covers most tourist areas
- **Bus**: Comprehensive network, including tourist buses
- **Bicing**: Bike-sharing system perfect for short trips
- **Walking**: Many attractions are within walking distance

## Insider Tips

1. **Siesta Time**: Many shops close between 2-5 PM
2. **Dinner Time**: Locals eat dinner late, around 9-10 PM
3. **Language**: Learn basic Catalan phrases - locals appreciate the effort
4. **Pickpockets**: Be aware in crowded tourist areas
5. **Beach Season**: Beaches are best from May to September

## Day-by-Day Itinerary Suggestion

### Day 1: Gaudí's Barcelona
- Morning: Sagrada Familia
- Afternoon: Park Güell
- Evening: Dinner in Gràcia neighborhood

### Day 2: Historic Center
- Morning: Gothic Quarter exploration
- Afternoon: Picasso Museum and Born district
- Evening: Tapas tour in El Born

### Day 3: Beach and Modern Barcelona
- Morning: Barceloneta Beach
- Afternoon: Olympic Port and Vila Olímpica
- Evening: Sunset at Bunkers del Carmel

## Conclusion

Barcelona is a city that captures hearts with its unique blend of tradition and innovation. Every corner tells a story, every meal is a celebration, and every sunset over the Mediterranean creates memories that last a lifetime. Whether this is your first visit or your tenth, Barcelona always has new secrets to reveal.

*Pack your bags, bring your sense of adventure, and get ready to fall in love with one of Europe's most enchanting cities.*`

  return NextResponse.json({
    markdown: sampleMarkdown,
    wordCount: sampleMarkdown.split(/\s+/).length,
    generatedAt: new Date().toISOString(),
    topic: "Barcelona Travel Guide",
    language: "English",
    tone: "Informative",
    creativity: "Medium"
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { topic, language, tone, creativity, includeItinerary } = body

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Generate different content based on the prompt
    const dynamicMarkdown = `# ${topic}: An AI-Generated Blog

*Generated with settings: Language: ${language}, Tone: ${tone}, Creativity: ${creativity}${includeItinerary ? ', With Itinerary Context' : ''}*

## Introduction

Welcome to this comprehensive guide about ${topic}. This blog was generated using advanced AI technology to provide you with insightful, engaging, and informative content tailored to your preferences.


![Scenic View](https://picsum.photos/id/237/200/300)

## Main Content

${creativity === 'High' ? 
  `### Creative Exploration
  
  Imagine stepping into a world where ${topic.toLowerCase()} becomes not just a subject, but a journey of discovery. Every aspect holds secrets waiting to be unveiled, stories yearning to be told, and experiences begging to be lived.` 
  : 
  `### Overview
  
  ${topic} represents an important subject that deserves careful consideration and detailed exploration. Let's dive into the key aspects that make this topic particularly noteworthy.`
}

## Key Points

1. **Historical Context**: Understanding the background and evolution
2. **Current Relevance**: Why this matters in today's world
3. **Practical Applications**: How you can apply this knowledge
4. **Future Outlook**: What to expect moving forward

${includeItinerary ? `
## Recommended Itinerary

Based on your travel history and preferences, here's a suggested approach:

### Day 1: Foundation
- Morning: Initial exploration and orientation
- Afternoon: Deep dive into core concepts
- Evening: Reflection and planning

### Day 2: Implementation
- Morning: Practical application
- Afternoon: Advanced techniques
- Evening: Integration and synthesis

### Day 3: Mastery
- Morning: Expert-level insights
- Afternoon: Personal customization
- Evening: Future planning
` : ''}

## Conclusion

${topic} offers a rich tapestry of opportunities for learning, growth, and exploration. Whether you're a beginner or an expert, there's always something new to discover.

${tone === 'Casual' ? 
  `Hope you enjoyed this deep dive! Feel free to explore further and make this knowledge your own. The journey is just beginning! 🚀` 
  : 
  `We trust this comprehensive analysis provides valuable insights for your continued exploration of this subject matter.`
}

---

*This blog was generated on ${new Date().toLocaleDateString()} using AI technology. Word count: approximately ${Math.floor(Math.random() * 500) + 800} words.*`

    return NextResponse.json({
      markdown: dynamicMarkdown,
      wordCount: dynamicMarkdown.split(/\s+/).length,
      generatedAt: new Date().toISOString(),
      topic,
      language,
      tone,
      creativity,
      includeItinerary
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to generate blog content' },
      { status: 500 }
    )
  }
}