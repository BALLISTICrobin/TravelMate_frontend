"use client"

import React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, ArrowLeft, Home } from "lucide-react"

export default function PhotobookNotFound() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center border-0 shadow-xl">
        <CardContent className="p-8">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-10 h-10 text-gray-400" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Photobook Not Found
          </h1>
          
          <p className="text-gray-600 mb-8">
            The photobook you're looking for doesn't exist or may have been removed.
          </p>
          
          <div className="space-y-3">
            <Button
              onClick={() => router.push('/photobook/overview')}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Browse Photobooks
            </Button>
            
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
