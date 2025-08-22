"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FlipbookViewer } from "@/components/flipbook-viewer"
import { ReactFlipbookViewer } from "@/components/react-flipbook-viewer"

// Demo data to test the flipbook
const demoPhotobookData = {
  title: "European Adventure 2024",
  subtitle: "7 Days Through Paris, Rome & Barcelona",
  results: {
    "Front Cover": [
      "https://i.ibb.co/wNZ6brjB/photobook-front-cover.jpg"
    ],
    "day1": [
      "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=800",
      "https://images.unsplash.com/photo-1549144511-f099e773c147?w=800",
      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800"
    ],
    "day2": [
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800",
      "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=800",
      "https://images.unsplash.com/photo-1525874684015-58379d421a52?w=800"
    ],
    "Back Cover": [
      "https://i.ibb.co/YFF7qvWP/photobook-back-cover.jpg"
    ]
  }
}

export default function FlipbookDemo() {
  const [showFlipbook, setShowFlipbook] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="text-3xl">Flipbook Demo</CardTitle>
            <p className="text-gray-600">Test the Turn.js flipbook implementation</p>
          </CardHeader>
          <CardContent>
            <Button
              size="lg"
              onClick={() => setShowFlipbook(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              Open Flipbook Demo
            </Button>
          </CardContent>
        </Card>

        {showFlipbook && (
          <ReactFlipbookViewer
            photobookData={demoPhotobookData}
            onClose={() => setShowFlipbook(false)}
          />
        )}
      </div>
    </div>
  )
}
