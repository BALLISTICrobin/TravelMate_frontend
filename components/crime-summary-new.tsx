"use client"

import { CrimeStats } from '@/lib/types'
import { Activity, MapPin, Users, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CrimeSummaryProps {
  stats: CrimeStats
}

export default function CrimeSummary({ stats }: CrimeSummaryProps) {
  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="group bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 hover:border-red-300 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Incidents</CardTitle>
            <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors duration-300">
              <Activity className="h-4 w-4 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.totalIncidents.toLocaleString()}</div>
            <p className="text-xs text-gray-500">Crime records analyzed</p>
          </CardContent>
        </Card>

        <Card className="group bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 hover:border-orange-300 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Top Crime Type</CardTitle>
            <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors duration-300">
              <MapPin className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-gray-900 truncate">
              {stats.topCrimeTypes[0]?.type || 'N/A'}
            </div>
            <p className="text-xs text-gray-500">
              {stats.topCrimeTypes[0]?.count || 0} incidents
            </p>
          </CardContent>
        </Card>

        <Card className="group bg-gradient-to-br from-yellow-50 to-green-50 border border-yellow-200 hover:border-yellow-300 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Most Affected Borough</CardTitle>
            <div className="p-2 bg-yellow-100 rounded-lg group-hover:bg-yellow-200 transition-colors duration-300">
              <Users className="h-4 w-4 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-gray-900">
              {stats.boroughBreakdown[0]?.borough || 'N/A'}
            </div>
            <p className="text-xs text-gray-500">
              {stats.boroughBreakdown[0]?.count || 0} incidents
            </p>
          </CardContent>
        </Card>

        <Card className="group bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 hover:border-green-300 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Data Status</CardTitle>
            <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors duration-300">
              <Clock className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-gray-900">Live</div>
            <p className="text-xs text-gray-500">Updated continuously</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Crime Types */}
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-900">
              <MapPin className="w-5 h-5 mr-2 text-red-500" />
              Top Crime Types
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.topCrimeTypes.slice(0, 5).map((crime, index) => (
              <div key={crime.type} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium text-gray-900 truncate max-w-xs">
                    {crime.type}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">{crime.count.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">
                    {((crime.count / stats.totalIncidents) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Borough Breakdown */}
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-900">
              <Users className="w-5 h-5 mr-2 text-blue-500" />
              Borough Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.boroughBreakdown.map((borough, index) => (
              <div key={borough.borough} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {borough.borough}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">{borough.count.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">
                    {((borough.count / stats.totalIncidents) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
