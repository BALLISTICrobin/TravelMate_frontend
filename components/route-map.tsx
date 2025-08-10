"use client"

import React, { useEffect, useRef, useState } from "react"
import maplibregl from "maplibre-gl"
import 'maplibre-gl/dist/maplibre-gl.css'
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

        // Build a lookup map for fast name->coords
        const coordByName = new Map<string, [number, number]>()
        coordinates.forEach((c) => coordByName.set(c.name, c.coords))

  // Clear previous markers
        markersRef.current.forEach((m) => m.remove())
        markersRef.current = []
        // Clear previous segment layers/sources
        segmentLayerIdsRef.current.forEach((id) => {
          try { if (mapInstance.getLayer(id)) mapInstance.removeLayer(id) } catch {}
        })
        segmentSourceIdsRef.current.forEach((id) => {
          try { if (mapInstance.getSource(id)) mapInstance.removeSource(id) } catch {}
        })
        segmentLayerIdsRef.current = []
        segmentSourceIdsRef.current = []

        // Determine ordered stop names from travel segments
        const travelSegments: Array<{ from: [number, number]; to: [number, number]; fromName: string; toName: string; mode?: string; index: number }> = []
        let segIndex = 0
        for (const day of itinerary.days) {
          for (const item of day.items || []) {
            if (item.type === 'travel' && item.from && item.to) {
              const from = coordByName.get(item.from)
              const to = coordByName.get(item.to)
              if (from && to) {
                travelSegments.push({ from, to, fromName: item.from, toName: item.to, mode: item.mode?.toLowerCase(), index: segIndex++ })
              }
            }
          }
        }

        const orderedStopNames: string[] = []
        if (travelSegments.length > 0) {
          orderedStopNames.push(travelSegments[0].fromName)
          travelSegments.forEach((s) => orderedStopNames.push(s.toName))
        }
        // Dedupe consecutive duplicates
        const orderedUniqueNames = orderedStopNames.filter((n, i) => i === 0 || n !== orderedStopNames[i - 1])

        const includedMarkers = (orderedUniqueNames.length > 0
          ? orderedUniqueNames
          : coordinates.map((c) => c.name)
        )
          .map((name) => ({ name, coords: coordByName.get(name)! }))
          .filter((x) => !!x.coords)

        // Add markers only (no route line per user request)
        includedMarkers.forEach((loc, index) => {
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

        // Draw per-segment lines based on travel items (in order)

        // Helper to add a line layer from a GeoJSON feature with styles
        const addLine = (feature: any, idBase: string, color: string, dash?: number[]) => {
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
                'line-width': 3,
                ...(dash ? { 'line-dasharray': dash } : {}),
                'line-opacity': 0.9,
              },
            })
            segmentSourceIdsRef.current.push(sourceId)
            segmentLayerIdsRef.current.push(layerId)
          } catch (e) {
            console.warn('Failed to add line layer', e)
          }
        }

        const GEOAPIFY_KEY = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || 'ca7a3406ddf741af8d6a49d9aa2835f5'

        await Promise.allSettled(
          travelSegments.map(async (seg) => {
            const idBase = `seg-${seg.index}`
            const [fromLng, fromLat] = seg.from
            const [toLng, toLat] = seg.to
            const mode = seg.mode || 'drive'

            if (mode.includes('plane') || mode.includes('flight') || mode.includes('air')) {
              // Straight line for flights
              const straight = {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: [seg.from, seg.to] },
              }
              addLine(straight, idBase, '#10b981', [2, 2]) // green dashed
              return
            }

            // Routed path for ground travel (drive/train/bus)
            const url = new URL('https://api.geoapify.com/v1/routing')
            url.searchParams.set('waypoints', `${fromLat},${fromLng}|${toLat},${toLng}`)
            url.searchParams.set('mode', 'drive')
            url.searchParams.set('apiKey', GEOAPIFY_KEY)
            try {
              const res = await fetch(url.toString())
              if (!res.ok) throw new Error(`routing ${res.status}`)
              const data = await res.json()
              const feat = data.features?.[0]
              if (feat) {
                // Color by mode for clarity
                const color = mode.includes('train') ? '#0ea5e9' : '#ef4444' // blue for train, red for car/bus
                addLine(feat, idBase, color)
              }
            } catch (e) {
              console.warn('Routing failed, drawing straight fallback', e)
              const straight = {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: [seg.from, seg.to] },
              }
              addLine(straight, idBase, '#94a3b8', [4, 2]) // gray dashed fallback
            }
          })
        )

        // Fit to markers if we have at least one
        if (includedMarkers.length) {
          const bounds = new maplibregl.LngLatBounds()
          includedMarkers.forEach((c) => bounds.extend(c.coords))
          mapInstance.fitBounds(bounds, { padding: 50 })
        }
      } catch (err) {
        console.error('RouteMap: failed to draw markers', err)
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
  }, [itinerary])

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

      {/* Map Info */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-3 text-xs text-gray-600 max-w-xs">
        <p className="font-medium mb-1">Map Tips</p>
        <p>• Numbers show the order of destinations</p>
        <p>• Click any marker for details</p>
      </div>
    </div>
  )
}
