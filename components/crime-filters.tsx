"use client"

import { CrimeFilter } from '@/lib/types'
import { 
  CRIME_CATEGORIES, 
  TIME_PERIODS 
} from '@/lib/crime-utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Filter, X, Calendar, Tag } from 'lucide-react'

interface CrimeFiltersProps {
  filters: CrimeFilter
  onFiltersChange: (filters: CrimeFilter) => void
}

export function CrimeFilters({ filters, onFiltersChange }: CrimeFiltersProps) {
  const handleFilterChange = (key: keyof CrimeFilter, value: string | undefined) => {
    const newFilters = { ...filters, [key]: value }
    onFiltersChange(newFilters)
  }

  const clearFilters = () => {
    onFiltersChange({})
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined)

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 hover:border-blue-300 transition-all duration-300 hover:shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between text-gray-900">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Filter className="w-5 h-5 text-blue-600" />
              </div>
              <span>Filter Crime Data</span>
            </div>
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="h-8 px-3 text-xs bg-red-50 hover:bg-red-100 text-red-600 border-red-300 hover:border-red-400"
              >
                <X className="w-3 h-3 mr-1" />
                Clear All
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {/* Crime Type Filter */}
            <div className="space-y-3">
              <Label htmlFor="crimeType" className="text-gray-700 font-medium flex items-center">
                <Tag className="w-4 h-4 mr-2 text-red-500" />
                Crime Type
              </Label>
              <Select
                value={filters.crimeType || 'all'}
                onValueChange={(value) => handleFilterChange('crimeType', value === 'all' ? undefined : value)}
              >
                <SelectTrigger className="bg-white border-gray-300 text-gray-900 hover:border-gray-400 focus:border-blue-500 focus:ring-blue-500">
                  <SelectValue placeholder="All crime types" />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200 text-gray-900">
                  <SelectItem value="all" className="hover:bg-gray-50">All Crime Types</SelectItem>
                  {CRIME_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category} className="hover:bg-gray-50">
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Time Period Filter */}
            <div className="space-y-3">
              <Label htmlFor="timePeriod" className="text-gray-700 font-medium flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                Time Period
              </Label>
              <Select
                value={filters.timePeriod || 'all'}
                onValueChange={(value) => handleFilterChange('timePeriod', value === 'all' ? undefined : value)}
              >
                <SelectTrigger className="bg-white border-gray-300 text-gray-900 hover:border-gray-400 focus:border-blue-500 focus:ring-blue-500">
                  <SelectValue placeholder="All time periods" />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200 text-gray-900">
                  <SelectItem value="all" className="hover:bg-gray-50">All Time</SelectItem>
                  {TIME_PERIODS.map((period) => (
                    <SelectItem key={period} value={period} className="hover:bg-gray-50">
                      {period}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span className="font-medium">Active filters:</span>
                <div className="flex flex-wrap gap-2">
                  {filters.crimeType && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">
                      {filters.crimeType}
                      <button
                        onClick={() => handleFilterChange('crimeType', undefined)}
                        className="ml-1 hover:text-red-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {filters.timePeriod && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                      {filters.timePeriod}
                      <button
                        onClick={() => handleFilterChange('timePeriod', undefined)}
                        className="ml-1 hover:text-blue-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
