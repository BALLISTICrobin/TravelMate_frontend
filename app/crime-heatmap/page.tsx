"use client"

import { useState, useEffect } from 'react'
import { CrimeHeatmap } from '@/components/crime-heatmap'
import { CrimeFilters } from '@/components/crime-filters'
import CrimeSummary from '@/components/crime-summary'
import { CrimeData, CrimeFilter } from '@/lib/types'
import { loadNYPDData, filterCrimeData, calculateCrimeStats, getDataDateRange } from '@/lib/crime-utils'
import LocationSearch from '@/components/location-search'
import { Footer } from '@/components/footer'


export default function CrimeHeatmapPage() {
  const [crimeData, setCrimeData] = useState<CrimeData[]>([])
  const [filteredData, setFilteredData] = useState<CrimeData[]>([])
  // Default to no filters so we show data immediately
  const [filters, setFilters] = useState<CrimeFilter>({})
  const [isLoading, setIsLoading] = useState(true)
  const [focusCoord, setFocusCoord] = useState<{ lat: number; lon: number; label?: string } | undefined>()

  // Load NYPD data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        const data = await loadNYPDData()
        setCrimeData(data)
        setFilteredData(data)
      } catch (error) {
        console.error('Failed to load crime data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    loadData()
  }, [])

  // Apply filters when they change
  useEffect(() => {
    const filtered = filterCrimeData(crimeData, filters)
    setFilteredData(filtered)
  }, [filters, crimeData])

  const handleFiltersChange = (newFilters: CrimeFilter) => {
    setFilters(newFilters)
  }

  const stats = calculateCrimeStats(filteredData)

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Enhanced Header Section */}
      <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-red-400 to-orange-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
            <div className="text-center space-y-4">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                🚨 Crime Heatmap Explorer
              </h1>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Explore crime patterns for trip planning and safety awareness. Search a location to center the map and apply simple filters to understand trends. Note: current dataset covers NYC (NYPD); other regions may show no points.
              </p>
              <div className="flex items-center justify-center space-x-6 pt-4">
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/70 rounded-full shadow-sm border border-gray-200/50">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">Dataset Active</span>
                </div>
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/70 rounded-full shadow-sm border border-gray-200/50">
                  <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">NYPD by Default</span>
                </div>
                <div className="flex items-center space-x-2 px-4 py-2 bg-white/70 rounded-full shadow-sm border border-gray-200/50">
                  <span className="text-sm font-medium text-gray-700">Range: {getDataDateRange(crimeData).label}</span>
                </div>
              </div>
              {/* Location Search */}
              <div className="max-w-xl mx-auto pt-2">
                <LocationSearch onSelect={(s) => setFocusCoord({ lat: s.lat, lon: s.lon, label: s.label })} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-32">
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-24 h-24 border-4 border-red-200 rounded-full animate-ping"></div>
                <div className="absolute top-0 left-0 w-24 h-24 border-4 border-red-500 rounded-full animate-spin"></div>
                <div className="absolute top-2 left-2 w-20 h-20 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-white animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                </div>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Loading NYPD Crime Data</h2>
              <p className="text-gray-600 text-lg">Processing 150,000+ crime records...</p>
              <div className="mt-6 flex space-x-2 justify-center">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Summary Section */}
            <div className="mb-8">
              <CrimeSummary stats={stats} />
            </div>

            {/* Filters and Map Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Filters Panel */}
              <div className="lg:col-span-1">
                <div className="sticky top-8">
                  <CrimeFilters
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                  />
                </div>
              </div>

              {/* Map Section */}
              <div className="lg:col-span-3">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                  <div className="p-4 bg-gradient-to-r from-red-50 to-orange-50 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                        Interactive Crime Map
                      </h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span>High Crime</span>
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span>Medium</span>
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>Low</span>
                      </div>
                    </div>
                  </div>
                  <CrimeHeatmap
                    crimeData={filteredData}
                    filters={filters}
                    focusCoord={focusCoord}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
  </div>
  <Footer />
  </>
  )
}
