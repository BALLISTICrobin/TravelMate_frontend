"use client"

import React, { useEffect, useRef, useState } from "react"
import maplibregl from "maplibre-gl"
import 'maplibre-gl/dist/maplibre-gl.css'
import { geocodePlace } from "@/lib/geo"
import { ItineraryResponse, NewTravelItinerary } from "@/lib/types"
import { Loader2 } from "lucide-react"

interface EnhancedRouteMapProps {
  itinerary: ItineraryResponse | NewTravelItinerary
  selectedCity?: number
  selectedLocation?: {
    latitude: number
    longitude: number
    name: string
    type?: 'accommodation' | 'activity'
  }
  onLocationSelect?: (location: {
    latitude: number
    longitude: number
    name: string
    type?: 'accommodation' | 'activity'
  }) => void
}

export function EnhancedRouteMap({ itinerary, selectedCity, selectedLocation, onLocationSelect }: EnhancedRouteMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const styleFallbackTried = useRef(false)
  const segmentLayerIdsRef = useRef<string[]>([])
  const segmentSourceIdsRef = useRef<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
  if (!mapContainer.current) return

  // 1) Initialize the map immediately
  setLoading(true)
    setError(null)

  console.log('[RouteMap] init start')
  const mapInstance = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=ca7a3406ddf741af8d6a49d9aa2835f5`,
      center: [139.6917, 35.6895], // default Tokyo-ish center as a fallback
      zoom: 4,
    })

    map.current = mapInstance

    mapInstance.on('load', () => {
      console.log('[RouteMap] map loaded')
      setLoading(false)
      mapInstance.resize()
    })

    // Safety: ensure spinner clears even if 'load' event is delayed
    const safetyTimer = setTimeout(() => {
      console.log('[RouteMap] safety timer fired')
      setLoading(false)
    }, 4000)

    mapInstance.on('error', (e) => {
      console.error('Map error:', e)
      // Try a style fallback once if the default style fails
      if (!styleFallbackTried.current && map.current) {
        styleFallbackTried.current = true
        console.warn('[RouteMap] applying style fallback to demotiles')
        try {
          map.current.setStyle('https://demotiles.maplibre.org/style.json')
          return
        } catch {}
      }
      setError('Failed to load map')
      setLoading(false)
    })

    // 2) In parallel, geocode unique locations and add markers once ready
    const controller = new AbortController()
    const buildAndDraw = async () => {
      try {
        // Check if it's the new format (with Cities) or old format (with days)
        const isNewFormat = 'Cities' in itinerary
        const locations: string[] = []
        
        if (isNewFormat) {
          // New format: America -> Zurich -> Lucerne -> Interlaken -> Bern
          const newItinerary = itinerary as NewTravelItinerary
          
          // Add origin (start_location)
          if (newItinerary.overview.start_location) {
            locations.push(newItinerary.overview.start_location)
          }
          
          // Add each city destination in order
          newItinerary.Cities.forEach(city => {
            if (city.travel.to) {
              locations.push(city.travel.to)
            }
          })
        } else {
          // Old format: keep existing logic
          const oldItinerary = itinerary as ItineraryResponse
          if (oldItinerary.overview.destination) locations.push(oldItinerary.overview.destination)
          
          for (const day of oldItinerary.days) {
            for (const item of day.items || []) {
              if (item.type === 'travel') {
                if (item.from) locations.push(item.from)
                if (item.to) locations.push(item.to)
              }
            }
          }
        }

        // Remove duplicates while preserving order
        const uniqueLocations = [...new Set(locations)]
        console.log('Route locations:', uniqueLocations)

        // Geocode all locations
        const results = await Promise.allSettled(
          uniqueLocations.map(async (name) => {
            const coords = await geocodePlace(name, controller.signal)
            return coords ? { name, coords: [coords.lng, coords.lat] as [number, number] } : null
          })
        )

        const coordinates = results
          .filter((r): r is PromiseFulfilledResult<{ name: string; coords: [number, number] } | null> => r.status === 'fulfilled')
          .map((r) => r.value)
          .filter((v): v is { name: string; coords: [number, number] } => !!v)

        console.log('Geocoded coordinates:', coordinates)

        // Clear previous markers and layers
        markersRef.current.forEach((m) => m.remove())
        markersRef.current = []
        segmentLayerIdsRef.current.forEach((id) => {
          try { if (mapInstance.getLayer(id)) mapInstance.removeLayer(id) } catch {}
        })
        segmentSourceIdsRef.current.forEach((id) => {
          try { if (mapInstance.getSource(id)) mapInstance.removeSource(id) } catch {}
        })
        segmentLayerIdsRef.current = []
        segmentSourceIdsRef.current = []

        // Add activity/accommodation markers if viewing specific location
        if (selectedCity !== undefined && isNewFormat) {
          const newItinerary = itinerary as NewTravelItinerary
          const city = newItinerary.Cities[selectedCity]
          
          if (city) {
            // Automatically zoom to the selected city
            if (city.Accomodation?.geocode) {
              mapInstance.flyTo({
                center: [city.Accomodation.geocode.longitude, city.Accomodation.geocode.latitude],
                zoom: 12,
                duration: 1000
              })
            }
            
            // Add accommodation marker with hotel icon and always visible title
            if (city.Accomodation?.geocode) {
              const hotelEl = document.createElement('div')
              hotelEl.style.cssText = [
                'display:flex',
                'flex-direction:column',
                'align-items:center',
                'cursor:pointer'
              ].join(';')
              
              // Create marker icon
              const iconDiv = document.createElement('div')
              iconDiv.style.cssText = [
                'width:40px',
                'height:40px',
                'border-radius:8px',
                'background:#059669', // Green for hotels
                'border:3px solid #fff',
                'color:#fff',
                'font-weight:700',
                'font-size:20px',
                'display:flex',
                'align-items:center',
                'justify-content:center',
                'box-shadow:0 4px 12px rgba(0,0,0,0.3)',
                'cursor:pointer'
              ].join(';')
              iconDiv.innerHTML = '🏨'
              
              // Create title label
              const titleDiv = document.createElement('div')
              titleDiv.style.cssText = [
                'background:rgba(255,255,255,0.95)',
                'color:#333',
                'padding:4px 8px',
                'border-radius:4px',
                'font-size:12px',
                'font-weight:600',
                'margin-top:4px',
                'box-shadow:0 2px 4px rgba(0,0,0,0.2)',
                'white-space:nowrap',
                'max-width:150px',
                'overflow:hidden',
                'text-overflow:ellipsis'
              ].join(';')
              titleDiv.textContent = city.Accomodation.name
              
              hotelEl.appendChild(iconDiv)
              hotelEl.appendChild(titleDiv)

              // Add click handler
              hotelEl.addEventListener('click', () => {
                if (onLocationSelect) {
                  onLocationSelect({
                    latitude: city.Accomodation.geocode.latitude,
                    longitude: city.Accomodation.geocode.longitude,
                    name: city.Accomodation.name,
                    type: 'accommodation'
                  })
                }
              })

              const hotelMarker = new maplibregl.Marker({ element: hotelEl })
                .setLngLat([city.Accomodation.geocode.longitude, city.Accomodation.geocode.latitude])
                .addTo(mapInstance)
              markersRef.current.push(hotelMarker)
            }

            // Add activity markers with different icons and visible titles
            city.days.forEach(day => {
              day.activities.forEach(activity => {
                if (activity.geocode) {
                  const activityContainer = document.createElement('div')
                  activityContainer.style.cssText = [
                    'display:flex',
                    'flex-direction:column',
                    'align-items:center',
                    'cursor:pointer'
                  ].join(';')
                  
                  const isAttraction = activity.tag === 'attraction'
                  const isActivity = activity.tag === 'activity'
                  
                  // Create activity icon
                  const activityEl = document.createElement('div')
                  activityEl.style.cssText = [
                    'width:36px',
                    'height:36px',
                    'border-radius:50%',
                    isAttraction ? 'background:#dc2626' : isActivity ? 'background:#7c3aed' : 'background:#ea580c', // Red for attractions, Purple for activities, Orange for others
                    'border:3px solid #fff',
                    'color:#fff',
                    'font-weight:700',
                    'font-size:16px',
                    'display:flex',
                    'align-items:center',
                    'justify-content:center',
                    'box-shadow:0 4px 12px rgba(0,0,0,0.3)',
                    'cursor:pointer'
                  ].join(';')
                  
                  activityEl.innerHTML = isAttraction ? '🎯' : isActivity ? '🎪' : '📍'
                  
                  // Create title label
                  const titleDiv = document.createElement('div')
                  titleDiv.style.cssText = [
                    'background:rgba(255,255,255,0.95)',
                    'color:#333',
                    'padding:4px 8px',
                    'border-radius:4px',
                    'font-size:11px',
                    'font-weight:600',
                    'margin-top:4px',
                    'box-shadow:0 2px 4px rgba(0,0,0,0.2)',
                    'white-space:nowrap',
                    'max-width:120px',
                    'overflow:hidden',
                    'text-overflow:ellipsis'
                  ].join(';')
                  titleDiv.textContent = activity.title
                  
                  activityContainer.appendChild(activityEl)
                  activityContainer.appendChild(titleDiv)

                  // Add click handler
                  activityContainer.addEventListener('click', () => {
                    if (onLocationSelect) {
                      onLocationSelect({
                        latitude: activity.geocode.latitude,
                        longitude: activity.geocode.longitude,
                        name: activity.title,
                        type: 'activity'
                      })
                    }
                  })

                  const activityMarker = new maplibregl.Marker({ element: activityContainer })
                    .setLngLat([activity.geocode.longitude, activity.geocode.latitude])
                    .addTo(mapInstance)
                  markersRef.current.push(activityMarker)
                }
              })
            })
          }
        }

        // Add numbered markers for each main route location
        coordinates.forEach((loc, index) => {
          const el = document.createElement('div')
          el.style.cssText = [
            'width:32px',
            'height:32px',
            'border-radius:50%',
            index === 0 ? 'background:#2563EB' : 'background:#0d9488', // Blue for origin, teal for destinations
            'border:3px solid #fff',
            'color:#fff',
            'font-weight:700',
            'font-size:14px',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'box-shadow:0 4px 12px rgba(0,0,0,0.3)',
            'cursor:pointer'
          ].join(';')
          el.textContent = String(index + 1)

          const marker = new maplibregl.Marker({ element: el })
            .setLngLat(loc.coords)
            .setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(`
              <div style="padding: 8px; font-size: 14px;">
                <strong>${loc.name}</strong><br>
                <span style="color: #666; font-size: 12px;">
                  ${index === 0 ? '🛫 Origin' : `📍 Stop ${index}`}
                </span>
              </div>
            `))
            .addTo(mapInstance)
          markersRef.current.push(marker)
        })

        // Draw route lines between consecutive locations
        const addRouteLine = (feature: any, idBase: string, color: string, dash?: number[]) => {
          const sourceId = `${idBase}-src`
          const layerId = `${idBase}-lyr`
          try {
            mapInstance.addSource(sourceId, { type: 'geojson', data: feature })
            mapInstance.addLayer({
              id: layerId,
              type: 'line',
              source: sourceId,
              layout: { 'line-join': 'round', 'line-cap': 'round' },
              paint: {
                'line-color': color,
                'line-width': 4,
                ...(dash ? { 'line-dasharray': dash } : {}),
                'line-opacity': 0.8,
              },
            })
            segmentSourceIdsRef.current.push(sourceId)
            segmentLayerIdsRef.current.push(layerId)
          } catch (e) {
            console.warn('Failed to add line layer', e)
          }
        }

        // Connect each consecutive pair of locations
        for (let i = 0; i < coordinates.length - 1; i++) {
          const fromCoord = coordinates[i].coords
          const toCoord = coordinates[i + 1].coords
          const fromName = coordinates[i].name
          const toName = coordinates[i + 1].name
          
          // Determine if this is a flight (intercontinental) or ground travel
          const isIntercontinental = (
            (fromName.toLowerCase().includes('america') || fromName.toLowerCase().includes('usa')) &&
            !toName.toLowerCase().includes('america')
          ) || Math.abs(fromCoord[0] - toCoord[0]) > 20 // longitude difference > 20 degrees

          if (isIntercontinental) {
            // Draw dashed line for flights
            const flightLine = {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: [fromCoord, toCoord] }
            }
            addRouteLine(flightLine, `flight-${i}`, '#2563EB', [3, 3])
          } else {
            // Draw solid line for ground travel
            const groundLine = {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: [fromCoord, toCoord] }
            }
            addRouteLine(groundLine, `ground-${i}`, '#10b981')
          }
        }

        // Focus on selected location if provided
        if (selectedLocation) {
          mapInstance.flyTo({
            center: [selectedLocation.longitude, selectedLocation.latitude],
            zoom: 15,
            duration: 1000
          })
          
          // Add special marker for selected location
          const el = document.createElement('div')
          el.style.cssText = [
            'width:24px',
            'height:24px',
            'border-radius:50%',
            selectedLocation.type === 'accommodation' ? 'background:#10B981' : 'background:#8B5CF6',
            'border:3px solid #fff',
            'box-shadow:0 4px 12px rgba(0,0,0,0.4)',
            'animation: pulse 2s infinite'
          ].join(';')

          const selectedMarker = new maplibregl.Marker({ element: el })
            .setLngLat([selectedLocation.longitude, selectedLocation.latitude])
            .setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(`
              <div style="padding: 8px; font-size: 14px;">
                <strong>${selectedLocation.name}</strong><br>
                <span style="color: #666; font-size: 12px;">
                  ${selectedLocation.type === 'accommodation' ? '🏨 Hotel' : '📍 Activity'}
                </span>
              </div>
            `))
            .addTo(mapInstance)
          markersRef.current.push(selectedMarker)
        } else {
          // Fit map to show all markers when no specific location or city is selected
          if (coordinates.length > 0) {
            const bounds = new maplibregl.LngLatBounds()
            coordinates.forEach((c) => bounds.extend(c.coords))
            mapInstance.fitBounds(bounds, { padding: 60 })
          }
        }

      } catch (err) {
        console.error('EnhancedRouteMap: failed to draw route', err)
      }
    }

    buildAndDraw()

    const onResize = () => {
      if (map.current) map.current.resize()
    }
    window.addEventListener('resize', onResize)

    return () => {
      clearTimeout(safetyTimer)
  controller.abort()
      markersRef.current.forEach((m) => m.remove())
      markersRef.current = []
      // Cleanup segment layers/sources
      segmentLayerIdsRef.current.forEach((id) => {
        try { if (map.current?.getLayer(id)) map.current.removeLayer(id) } catch {}
      })
      segmentSourceIdsRef.current.forEach((id) => {
        try { if (map.current?.getSource(id)) map.current.removeSource(id) } catch {}
      })
      segmentLayerIdsRef.current = []
      segmentSourceIdsRef.current = []
  window.removeEventListener('resize', onResize)
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [itinerary, selectedCity, selectedLocation, onLocationSelect])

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
      <div ref={mapContainer} className="h-full w-full min-h-[420px] bg-white" />

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-2 text-blue-600 animate-spin" />
            <p className="text-gray-600 text-sm">Loading route map...</p>
          </div>
        </div>
      )}

      {/* Map Info */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-3 text-xs text-gray-600 max-w-xs">
        <p className="font-medium mb-1">Travel Route</p>
        <p>• Blue markers: Origin/International</p>
        <p>• Teal markers: Destinations</p>
        <p>• Dashed lines: Flights</p>
        <p>• Solid lines: Ground travel</p>
      </div>

      {/* Add pulse animation styles */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
      `}</style>
    </div>
  )
}