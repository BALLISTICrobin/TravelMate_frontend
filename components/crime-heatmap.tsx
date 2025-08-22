"use client"

import { useEffect, useRef, useState } from 'react'
import { CrimeData, CrimeFilter } from '@/lib/types'
import { convertToHeatmapData } from '@/lib/crime-utils'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

interface CrimeHeatmapProps {
  crimeData: CrimeData[]
  filters: CrimeFilter
  focusCoord?: { lat: number; lon: number; label?: string }
}

export function CrimeHeatmap({ crimeData, filters, focusCoord }: CrimeHeatmapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!mapContainer.current) return

    // Initialize map
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm',
            minzoom: 0,
            maxzoom: 22
          }
        ]
      },
      center: [-74.006, 40.7128], // New York City
      zoom: 10,
      maxZoom: 18
    })

    // Add navigation controls
    map.current.addControl(new maplibregl.NavigationControl(), 'top-right')

    // Handle map load
    map.current.on('load', () => {
      setIsLoading(false)
      addHeatmapLayer()
    })

    return () => {
      if (map.current) {
        map.current.remove()
      }
    }
  }, [])

  // Update heatmap when data changes
  useEffect(() => {
    if (map.current && map.current.isStyleLoaded()) {
      console.log(`Updating heatmap with ${crimeData.length} crime records`)
      addHeatmapLayer()
    }
  }, [crimeData])

  // Add heatmap layer when map is ready
  const addHeatmapLayer = () => {
    if (!map.current) {
      console.log('Map not ready')
      return
    }

    console.log('Adding heatmap layer...')

    // Remove existing layers first, then sources
    try {
      if (map.current.getLayer('crime-points')) {
        map.current.removeLayer('crime-points')
      }
      if (map.current.getLayer('crime-heatmap')) {
        map.current.removeLayer('crime-heatmap')
      }
      if (map.current.getSource('crime-data')) {
        map.current.removeSource('crime-data')
      }
    } catch (error) {
      console.log('Error removing layers:', error)
    }

    // Convert crime data to heatmap format
    const heatmapData = convertToHeatmapData(crimeData)
    
    console.log(`Heatmap data points: ${heatmapData.length}`)
    
    if (heatmapData.length === 0) {
      console.log('No valid heatmap data to display')
      return
    }

    try {
      // Add crime data source
      map.current.addSource('crime-data', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: heatmapData.map(point => ({
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [point.lng, point.lat]
            },
            properties: {
              weight: point.weight,
              type: point.type,
              date: point.date,
              borough: point.borough
            }
          }))
        }
      })

      console.log('Crime data source added')

      // Add heatmap layer
      map.current.addLayer({
        id: 'crime-heatmap',
        type: 'heatmap',
        source: 'crime-data',
        paint: {
          'heatmap-weight': [
            'interpolate',
            ['linear'],
            ['get', 'weight'],
            0, 0,
            1, 1
          ],
          'heatmap-intensity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            0, 1,
            18, 3
          ],
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(0, 0, 255, 0)',
            0.2, 'rgba(0, 0, 255, 0.5)',
            0.4, 'rgba(0, 255, 255, 0.8)',
            0.6, 'rgba(0, 255, 0, 0.8)',
            0.8, 'rgba(255, 255, 0, 0.8)',
            1, 'rgba(255, 0, 0, 1)'
          ],
          'heatmap-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            0, 2,
            18, 20
          ],
          'heatmap-opacity': 0.8
        }
      })

      console.log('Heatmap layer added')

      // Add crime points layer for detailed view
      map.current.addLayer({
        id: 'crime-points',
        type: 'circle',
        source: 'crime-data',
        paint: {
          'circle-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            10, 2,
            18, 6
          ],
          'circle-color': '#ff4444',
          'circle-opacity': 0.7,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#ffffff'
        }
      })

      console.log('Crime points layer added')

      // Add popup on click
      map.current.on('click', 'crime-points', (e) => {
        if (!e.features?.[0]) return
        
        const feature = e.features[0]
        if (feature.geometry.type === 'Point') {
          const coordinates = feature.geometry.coordinates as [number, number]
          const properties = feature.properties
          
          // Create popup
          const popup = new maplibregl.Popup()
            .setLngLat(coordinates)
            .setHTML(`
              <div class="p-3 bg-white rounded-lg shadow-lg">
                <h3 class="font-bold text-lg mb-2 text-gray-800">${properties?.type || 'Unknown'}</h3>
                <p class="text-sm text-gray-600">Date: ${properties?.date || 'Unknown'}</p>
                <p class="text-sm text-gray-600">Borough: ${properties?.borough || 'Unknown'}</p>
                <p class="text-sm text-gray-600">Coordinates: ${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)}</p>
              </div>
            `)
            .addTo(map.current!)
        }
      })

      // Change cursor on hover
      map.current.on('mouseenter', 'crime-points', () => {
        if (map.current) map.current.getCanvas().style.cursor = 'pointer'
      })
      map.current.on('mouseleave', 'crime-points', () => {
        if (map.current) map.current.getCanvas().style.cursor = ''
      })

    } catch (error) {
      console.error('Error adding heatmap layers:', error)
    }
  }

  // Update heatmap when crime data changes
  useEffect(() => {
    if (map.current && !isLoading) {
      addHeatmapLayer()
    }
  }, [crimeData, isLoading])

  // Handle focus coordinate (from search)
  useEffect(() => {
    if (focusCoord && map.current) {
      map.current.flyTo({ center: [focusCoord.lon, focusCoord.lat], zoom: 13, duration: 1200 })
    }
  }, [focusCoord])

  return (
    <div className="relative w-full h-[600px]">
      {/* Out-of-coverage hint */}
      {focusCoord && (focusCoord.lat < 40.3 || focusCoord.lat > 41.1 || focusCoord.lon < -74.6 || focusCoord.lon > -73.5) && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <div className="bg-yellow-50 text-yellow-800 border border-yellow-200 px-3 py-2 rounded shadow-sm text-sm">
            No local crime points for "{focusCoord.label || 'this area'}". Current dataset covers NYC (NYPD) only.
          </div>
        </div>
      )}
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}

      {/* Map container */}
      <div ref={mapContainer} className="w-full h-full" />

      {/* Map controls overlay */}
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-white rounded-lg shadow-lg p-3">
          <h3 className="font-semibold text-sm text-gray-700 mb-2">Crime Heatmap</h3>
          <div className="text-xs text-gray-500 space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Low</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Medium</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>High</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data info overlay */}
      <div className="absolute bottom-4 right-4 z-10">
        <div className="bg-white rounded-lg shadow-lg p-3">
          <div className="text-xs text-gray-600">
            <p className="font-medium">Data Points: {crimeData.length}</p>
            <p className="text-gray-500">Zoom to see details</p>
          </div>
        </div>
      </div>
    </div>
  )
}
