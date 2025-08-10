"use client"

import React, { useEffect, useRef, useState } from "react"
import maplibregl from "maplibre-gl"
import { geocodePlace } from "@/lib/geo"
import { ItineraryResponse } from "@/lib/types"
import { Loader2 } from "lucide-react"

interface RouteMapProps {
  itinerary: ItineraryResponse
}

export function RouteMap({ itinerary }: RouteMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!mapContainer.current) return

    // 1) Initialize the map immediately so loading spinner can stop on load
    setLoading(true)
    setError(null)

    const mapInstance = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=ca7a3406ddf741af8d6a49d9aa2835f5`,
      center: [139.6917, 35.6895], // default Tokyo-ish center as a fallback
      zoom: 4,
    })

    map.current = mapInstance

    mapInstance.on('load', () => {
      // Stop showing the spinner as soon as the basemap is ready
      setLoading(false)
    })

    mapInstance.on('error', (e) => {
      console.error('Map error:', e)
      setError('Failed to load map')
      setLoading(false)
    })

    // 2) In parallel, geocode unique locations and add markers once ready
    const controller = new AbortController()
    const buildAndDraw = async () => {
      try {
        // Collect unique locations: destination + travel from/to
        const unique = new Set<string>()
        if (itinerary.overview.destination) unique.add(itinerary.overview.destination)
        for (const day of itinerary.days) {
          for (const item of day.items || []) {
            if (item.type === 'travel') {
              if (item.from) unique.add(item.from)
              if (item.to) unique.add(item.to)
            }
          }
        }

        const names = Array.from(unique).slice(0, 12) // cap to avoid long waits
        const results = await Promise.allSettled(
          names.map(async (name) => {
            const coords = await geocodePlace(name, controller.signal)
            return coords ? { name, coords: [coords.lng, coords.lat] as [number, number] } : null
          })
        )

        const coordinates = results
          .filter((r): r is PromiseFulfilledResult<{ name: string; coords: [number, number] } | null> => r.status === 'fulfilled')
          .map((r) => r.value)
          .filter((v): v is { name: string; coords: [number, number] } => !!v)

        // Clear previous markers
        markersRef.current.forEach((m) => m.remove())
        markersRef.current = []

        // Add markers only (no route line per user request)
        coordinates.forEach((loc, index) => {
          const el = document.createElement('div')
          el.style.cssText = [
            'width:28px',
            'height:28px',
            'border-radius:9999px',
            'background:#0d9488',
            'border:3px solid #fff',
            'color:#fff',
            'font-weight:700',
            'font-size:12px',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'box-shadow:0 2px 8px rgba(0,0,0,0.3)'
          ].join(';')
          el.textContent = String(index + 1)

          const marker = new maplibregl.Marker({ element: el })
            .setLngLat(loc.coords)
            .setPopup(new maplibregl.Popup({ offset: 16 }).setText(loc.name))
            .addTo(mapInstance)
          markersRef.current.push(marker)
        })

        // Fit to markers if we have at least one
        if (coordinates.length) {
          const bounds = new maplibregl.LngLatBounds()
          coordinates.forEach((c) => bounds.extend(c.coords))
          mapInstance.fitBounds(bounds, { padding: 50 })
        }
      } catch (err) {
        console.error('RouteMap: failed to draw markers', err)
      }
    }

    buildAndDraw()

    return () => {
      controller.abort()
      markersRef.current.forEach((m) => m.remove())
      markersRef.current = []
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [itinerary])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">Loading route map...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-sm text-red-600 mb-2">Failed to load map</p>
          <p className="text-xs text-gray-500">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full w-full relative">
      <div ref={mapContainer} className="h-full w-full" />
      
      {/* Map Controls Info */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-3 text-xs text-gray-600 max-w-xs">
        <p className="font-medium mb-1">Route Information</p>
        <p>• Numbers show the order of destinations</p>
        <p>• Click markers for location details</p>
        <p>• Lines show suggested travel routes</p>
      </div>
    </div>
  )
}
