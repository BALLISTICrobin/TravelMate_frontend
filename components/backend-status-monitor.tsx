"use client"

import React, { useState, useEffect } from 'react'
import { TripAIService } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react'

interface ServiceStatus {
  name: string
  status: 'healthy' | 'unhealthy' | 'checking'
  message?: string
  lastChecked?: Date
}

export function BackendStatusMonitor() {
  const [services, setServices] = useState<ServiceStatus[]>([
    { name: 'Application Health', status: 'checking' },
    { name: 'Travel Agent', status: 'checking' },
    { name: 'Embedding Service', status: 'checking' },
    { name: 'Photobook Service', status: 'checking' }
  ])
  
  const [isChecking, setIsChecking] = useState(false)

  const checkServices = async () => {
    setIsChecking(true)
    const now = new Date()

    // Application Health
    try {
      await TripAIService.getApplicationHealth()
      updateServiceStatus('Application Health', 'healthy', 'Service is running', now)
    } catch (error) {
      updateServiceStatus('Application Health', 'unhealthy', 'Service unavailable', now)
    }

    // Travel Agent Health
    try {
      await TripAIService.getTravelAgentHealth()
      updateServiceStatus('Travel Agent', 'healthy', 'AI service is running', now)
    } catch (error) {
      updateServiceStatus('Travel Agent', 'unhealthy', 'AI service unavailable', now)
    }

    // Embedding Service Health
    try {
      await TripAIService.getEmbeddingServiceHealth()
      updateServiceStatus('Embedding Service', 'healthy', 'Search service is running', now)
    } catch (error) {
      updateServiceStatus('Embedding Service', 'unhealthy', 'Search service unavailable', now)
    }

    // Photobook Service Health
    try {
      await TripAIService.getPhotobookHealth()
      updateServiceStatus('Photobook Service', 'healthy', 'Generation service is running', now)
    } catch (error) {
      updateServiceStatus('Photobook Service', 'unhealthy', 'Generation service unavailable', now)
    }

    setIsChecking(false)
  }

  const updateServiceStatus = (name: string, status: 'healthy' | 'unhealthy', message: string, lastChecked: Date) => {
    setServices(prev => prev.map(service => 
      service.name === name 
        ? { ...service, status, message, lastChecked }
        : service
    ))
  }

  useEffect(() => {
    checkServices()
  }, [])

  const getStatusIcon = (status: ServiceStatus['status']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'unhealthy':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'checking':
        return <AlertCircle className="h-4 w-4 text-yellow-600 animate-pulse" />
    }
  }

  const getStatusBadge = (status: ServiceStatus['status']) => {
    switch (status) {
      case 'healthy':
        return <Badge variant="default" className="bg-green-100 text-green-800">Healthy</Badge>
      case 'unhealthy':
        return <Badge variant="destructive">Unhealthy</Badge>
      case 'checking':
        return <Badge variant="secondary">Checking...</Badge>
    }
  }

  const overallHealth = services.every(s => s.status === 'healthy') ? 'healthy' : 
                       services.some(s => s.status === 'checking') ? 'checking' : 'unhealthy'

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">Backend Services Status</CardTitle>
        <div className="flex items-center gap-2">
          {getStatusIcon(overallHealth)}
          <Button
            variant="outline"
            size="sm"
            onClick={checkServices}
            disabled={isChecking}
            className="h-8"
          >
            <RefreshCw className={`h-3 w-3 mr-1 ${isChecking ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {services.map((service) => (
          <div key={service.name} className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(service.status)}
              <div>
                <h4 className="font-medium">{service.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {service.message || 'Checking status...'}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              {getStatusBadge(service.status)}
              {service.lastChecked && (
                <span className="text-xs text-muted-foreground">
                  {service.lastChecked.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        ))}
        
        <div className="mt-4 pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            <p className="mb-2">
              <strong>Backend URL:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081'}
            </p>
            <p>
              <strong>Overall Status:</strong> {' '}
              {overallHealth === 'healthy' && <span className="text-green-600">All services operational</span>}
              {overallHealth === 'unhealthy' && <span className="text-red-600">Some services unavailable</span>}
              {overallHealth === 'checking' && <span className="text-yellow-600">Checking services...</span>}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
