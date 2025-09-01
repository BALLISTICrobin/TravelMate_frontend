"use client";

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import axios from 'axios';
import Papa from 'papaparse';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts';
import { FaCloudversify, FaExclamationTriangle, FaDollarSign, FaChartBar } from 'react-icons/fa';
import { ArrowPathIcon } from '@heroicons/react/24/solid';
import { useGoogleAuth } from "@/hooks/use-google-auth";
import { useToast } from "@/components/ui/use-toast";
import { LogIn } from "lucide-react";

// --- Type Definitions ---
interface FormData {
    year: string; country: string; region: string; continent: string; month: string; day: string;
}
interface ApiResponse {
    Flood: string; Landslide: string; Storm: string; Wildfire: string;
}
interface ChartData {
    name: string; probability: number;
}
// **ACTION: Added 'Disaster Subtype' to the interface**
interface DisasterData {
    Country: string; Region: string; Continent: string; Location: string;
    'Disaster Type': string;
    'Disaster Subtype': string; // <-- NEW
    'Total Affected'?: string;
    "Total Damages ('000 US$)": string;
    Latitude: string; Longitude: string;
}
// **ACTION: Added 'disasterSubtype' to the interface**
interface MapLocation {
    position: [number, number]; popupText: string; disasterType: string; disasterSubtype: string; // <-- NEW
}
interface CountryStat {
    name: string; value: number;
}

const DISASTER_COLORS = {
    Flood: '#3b82f6', Storm: '#8b5cf6', Landslide: '#a16207', Wildfire: '#ef4444',
};

// --- Main Component ---
const DisasterForecasterPage = () => {
    // ... (State Management remains the same) ...
    const [formData, setFormData] = useState<FormData>({ year: '2025', country: '', region: '', continent: '', month: '', day: '', });
    const [isLoading, setIsLoading] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<ChartData[] | null>(null);
    const [mapLocations, setMapLocations] = useState<MapLocation[]>([]);
    const [locationData, setLocationData] = useState<Map<string, { region: string; continent: string }>>(new Map());
    const [countries, setCountries] = useState<string[]>([]);
    const [allDisasterData, setAllDisasterData] = useState<DisasterData[]>([]);
    const [countryRiskData, setCountryRiskData] = useState<CountryStat[]>([]);
    const [economicDamageData, setEconomicDamageData] = useState<CountryStat[]>([]);
    const { isSignedIn, user } = useGoogleAuth();
    const { toast } = useToast();
    const MapComponent = useMemo(() => dynamic(() => import('@/components/MapComponent'), {
        ssr: false,
        loading: () => <p className="text-center text-slate-400">Loading map...</p>
    }), []);

    // ... (useEffect for data fetching and analytics remains the same) ...
    useEffect(() => {
        const fetchAndProcessData = async () => {
            try {
                const response = await fetch('/1970-2021_DISASTERS.xlsx - emdat data.csv');
                const csvText = await response.text();

                Papa.parse<DisasterData>(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (result) => {
                        const data = result.data.filter(row => row.Country);
                        setAllDisasterData(data);

                        const countryMap = new Map<string, { region: string; continent: string }>();
                        const uniqueCountries = new Set<string>();
                        data.forEach(row => {
                            if (row.Country && row.Region && row.Continent) {
                                uniqueCountries.add(row.Country);
                                if (!countryMap.has(row.Country)) {
                                    countryMap.set(row.Country, { region: row.Region, continent: row.Continent });
                                }
                            }
                        });
                        setLocationData(countryMap);
                        setCountries(Array.from(uniqueCountries).sort());

                        calculateCountryRiskIndex(data);
                        calculateEconomicDamage(data);

                        setIsDataLoading(false);
                    },
                });
            } catch (err) {
                console.error("Failed to load location data:", err);
                setError("Could not load analytical data.");
                setIsDataLoading(false);
            }
        };

        const calculateCountryRiskIndex = (data: DisasterData[]) => {
            const riskMap = new Map<string, { frequency: number; impact: number }>();
            data.forEach(row => {
                const country = row.Country;
                const impact = parseInt(row['Total Affected']?.replace(/,/g, '') || '0', 10) || 0;
                if (!riskMap.has(country)) {
                    riskMap.set(country, { frequency: 0, impact: 0 });
                }
                const current = riskMap.get(country)!;
                current.frequency += 1;
                current.impact += impact;
            });
            const riskScores = Array.from(riskMap.entries()).map(([name, { frequency, impact }]) => ({
                name,
                value: Math.log1p(frequency) * 0.4 + Math.log1p(impact) * 0.6
            })).sort((a, b) => b.value - a.value).slice(0, 10);
            setCountryRiskData(riskScores);
        };

        const calculateEconomicDamage = (data: DisasterData[]) => {
            const damageMap = new Map<string, number>();
            data.forEach(row => {
                const country = row.Country;
                const damage = parseInt(row["Total Damages ('000 US$)"]?.replace(/,/g, '') || '0', 10) || 0;
                if (damage > 0) {
                    const currentDamage = damageMap.get(country) || 0;
                    damageMap.set(country, currentDamage + damage);
                }
            });
            const topDamages = Array.from(damageMap.entries()).map(([name, value]) => ({
                name,
                value: value / 1000
            })).sort((a, b) => b.value - a.value).slice(0, 10);
            setEconomicDamageData(topDamages);
        };

        fetchAndProcessData();
    }, []);

    // ... (handleInputChange and handleCountryChange remain the same) ...
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const country = e.target.value;
        const relatedData = locationData.get(country);
        setFormData(prev => ({
            ...prev, country, region: relatedData?.region || '', continent: relatedData?.continent || '',
        }));
        setResults(null);
        setMapLocations([]);
    };

    // --- handleSubmit is updated to pass disaster subtype to the map ---
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Removed auth checks for development
        // if (!isSignedIn || !user) { /* ... */ return; }
        // const authToken = localStorage.getItem("authToken");
        // if (!authToken) { /* ... */ return; }
        
        const authToken = localStorage.getItem("authToken") || "dev-token";

        setIsLoading(true);
        setError(null);
        setResults(null);
        setMapLocations([]);

        try {
            const backendUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/disaster/predict`;
            const response = await axios.post<ApiResponse>(backendUrl, formData, {
                headers: { 'Authorization': `Bearer ${authToken}` },
            });
            const apiResponse = response.data;
            const chartData = Object.entries(apiResponse).map(([name, value]) => ({
                name, probability: parseFloat(value.replace('%', '')),
            }));
            setResults(chartData);

            // **ACTION: Pass 'Disaster Subtype' when preparing map data**
            const locations = allDisasterData
                .filter(row => row.Country === formData.country && row.Latitude && row.Longitude)
                .map(row => ({
                    position: [parseFloat(row.Latitude), parseFloat(row.Longitude)] as [number, number],
                    popupText: row.Location || 'Location details unavailable',
                    disasterType: row['Disaster Type'] || 'Unknown',
                    disasterSubtype: row['Disaster Subtype'] || 'Not specified' // <-- NEW
                }))
                .filter(loc => !isNaN(loc.position[0]) && !isNaN(loc.position[1]));

            setMapLocations(locations);

        } catch (err) {
            let errorMessage = 'Failed to fetch disaster forecast. Please try again.';
            if (axios.isAxiosError(err) && err.response) {
                errorMessage = err.response.data.message || err.response.data.error || errorMessage;
            }
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    // ... (The JSX for the rest of the page remains the same) ...
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl"></div>
                <div className="absolute top-1/2 -left-40 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 right-1/4 w-64 h-64 bg-gradient-to-br from-pink-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
            </div>
            
            <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Enhanced Hero Section */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 border border-purple-200/50 mb-6">
                            <FaCloudversify className="w-5 h-5 text-purple-600 mr-2" />
                            <span className="text-sm font-medium text-purple-700">AI-Powered Disaster Analytics</span>
                        </div>
                        
                        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent mb-6">
                            Disaster Forecaster
                        </h1>
                        
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                            Predict natural disaster risks with advanced AI analytics. Explore historical data and get informed insights for your location.
                        </p>
                        
                        <div className="flex items-center justify-center gap-8 mt-8 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                                <FaExclamationTriangle className="w-4 h-4 text-amber-500" />
                                <span>Risk Analysis</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FaChartBar className="w-4 h-4 text-blue-500" />
                                <span>Historical Data</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FaDollarSign className="w-4 h-4 text-green-500" />
                                <span>Economic Impact</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
                        {/* Enhanced Form Section */}
                        <div className="lg:col-span-2">
                            <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                                <div className="text-center mb-8">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl mb-4">
                                        <FaCloudversify className="w-8 h-8 text-white" />
                                    </div>
                                    <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                                        Risk Forecaster
                                    </h2>
                                    <p className="text-gray-500 mt-2">Analyze disaster probability for any location</p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <label htmlFor="country" className="block text-sm font-semibold text-gray-700">
                                            Country
                                        </label>
                                        <select 
                                            id="country" 
                                            name="country" 
                                            value={formData.country} 
                                            onChange={handleCountryChange} 
                                            required 
                                            disabled={isDataLoading}
                                            className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 disabled:opacity-50 text-gray-700"
                                        >
                                            <option value="">{isDataLoading ? "Loading..." : "Select a Country"}</option>
                                            {countries.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label htmlFor="year" className="block text-sm font-semibold text-gray-700">
                                            Year
                                        </label>
                                        <input 
                                            type="number" 
                                            id="year" 
                                            name="year" 
                                            value={formData.year} 
                                            onChange={handleInputChange} 
                                            placeholder="e.g., 2025" 
                                            required 
                                            className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-gray-700"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label htmlFor="month" className="block text-sm font-semibold text-gray-700">
                                                Month
                                            </label>
                                            <input 
                                                type="number" 
                                                id="month" 
                                                name="month" 
                                                value={formData.month} 
                                                onChange={handleInputChange} 
                                                min="1" max="12" 
                                                placeholder="1-12" 
                                                required 
                                                className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-gray-700"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label htmlFor="day" className="block text-sm font-semibold text-gray-700">
                                                Day
                                            </label>
                                            <input 
                                                type="number" 
                                                id="day" 
                                                name="day" 
                                                value={formData.day} 
                                                onChange={handleInputChange} 
                                                min="1" max="31" 
                                                placeholder="1-31" 
                                                required 
                                                className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-gray-700"
                                            />
                                        </div>
                                    </div>

                                    <button 
                                        type="submit" 
                                        disabled={isLoading || isDataLoading} 
                                        className="w-full flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 shadow-lg shadow-purple-500/25"
                                    >
                                        {isDataLoading ? (
                                            <span className="flex items-center">
                                                <ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" />
                                                Loading Data...
                                            </span>
                                        ) : isLoading ? (
                                            <span className="flex items-center">
                                                <ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" />
                                                Forecasting...
                                            </span>
                                        ) : (
                                            <span className="flex items-center">
                                                <FaChartBar className="h-5 w-5 mr-2" />
                                                Forecast Risk
                                            </span>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Enhanced Results Section */}
                        <div className="lg:col-span-3">
                            {isLoading && (
                                <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-12">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mb-6">
                                            <ArrowPathIcon className="h-8 w-8 text-white animate-spin" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">Analyzing Data</h3>
                                        <p className="text-gray-600">Generating disaster risk forecast...</p>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="backdrop-blur-sm bg-red-50/90 border border-red-200/50 shadow-xl rounded-3xl p-8">
                                    <div className="text-center">
                                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <FaExclamationTriangle className="h-8 w-8 text-red-500" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-red-800 mb-2">Forecast Error</h3>
                                        <p className="text-red-600">{error}</p>
                                    </div>
                                </div>
                            )}

                            {results && (
                                <div className="space-y-8">
                                    {/* Results Chart */}
                                    <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                                        <div className="text-center mb-6">
                                            <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                                                Risk Forecast for {formData.country}
                                            </h3>
                                            <p className="text-gray-500">Predicted disaster probabilities for {formData.year}</p>
                                        </div>
                                        <div className="w-full h-80 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-4">
                                            <ResponsiveContainer>
                                                <BarChart data={results}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                    <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b' }} />
                                                    <YAxis unit="%" stroke="#64748b" tick={{ fill: '#64748b' }} />
                                                    <Tooltip 
                                                        contentStyle={{ 
                                                            backgroundColor: 'white', 
                                                            border: 'none',
                                                            borderRadius: '12px',
                                                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                                                        }} 
                                                    />
                                                    <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                                                        {results.map((entry) => (
                                                            <Cell 
                                                                key={entry.name} 
                                                                fill={DISASTER_COLORS[entry.name as keyof typeof DISASTER_COLORS]} 
                                                            />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Map Section */}
                                    {mapLocations.length > 0 && (
                                        <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                                            <div className="text-center mb-6">
                                                <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                                                    Historical Disaster Locations
                                                </h3>
                                                <p className="text-gray-500">Past disaster events in {formData.country}</p>
                                            </div>
                                            <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-gray-200 shadow-inner">
                                                <MapComponent locations={mapLocations} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {!isLoading && !results && !error && (
                                <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-12">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-3xl flex items-center justify-center mb-6">
                                            <FaChartBar className="h-10 w-10 text-purple-500" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-3">Ready for Analysis</h3>
                                        <p className="text-gray-600 max-w-md">
                                            Select a country and date to see predicted risk probabilities and explore historical disaster events on the map.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Enhanced Analytics Section */}
                    <div className="mt-20 pt-10">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent mb-4">
                                Global Disaster Insights
                            </h2>
                            <p className="text-xl text-gray-600">Historical analysis from 1970-2021</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            {/* Risk Index Chart */}
                            <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl flex items-center justify-center mr-4">
                                        <FaExclamationTriangle className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">Risk Index by Country</h3>
                                        <p className="text-gray-500">Top 10 most disaster-prone regions</p>
                                    </div>
                                </div>
                                
                                <div className="w-full h-96 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4">
                                    {isDataLoading ? (
                                        <div className="flex items-center justify-center h-full">
                                            <div className="text-center">
                                                <ArrowPathIcon className="h-8 w-8 text-amber-500 mx-auto mb-2 animate-spin" />
                                                <p className="text-amber-600">Calculating risk indices...</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <ResponsiveContainer>
                                            <BarChart data={countryRiskData} layout="vertical" margin={{ left: 30 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#fde68a" />
                                                <XAxis type="number" hide />
                                                <YAxis 
                                                    dataKey="name" 
                                                    type="category" 
                                                    width={100} 
                                                    tick={{ fill: '#92400e', fontSize: 12 }} 
                                                />
                                                <Tooltip 
                                                    cursor={{ fill: '#fef3c7' }} 
                                                    contentStyle={{ 
                                                        backgroundColor: 'white', 
                                                        border: 'none',
                                                        borderRadius: '12px',
                                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                                                    }} 
                                                />
                                                <Bar 
                                                    dataKey="value" 
                                                    name="Risk Score" 
                                                    fill="url(#riskGradient)" 
                                                    radius={[0, 4, 4, 0]}
                                                />
                                                <defs>
                                                    <linearGradient id="riskGradient" x1="0" y1="0" x2="1" y2="0">
                                                        <stop offset="0%" stopColor="#f59e0b" />
                                                        <stop offset="100%" stopColor="#ea580c" />
                                                    </linearGradient>
                                                </defs>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </div>
                            </div>

                            {/* Economic Damage Chart */}
                            <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-green-500 rounded-xl flex items-center justify-center mr-4">
                                        <FaDollarSign className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">Economic Impact</h3>
                                        <p className="text-gray-500">Top 10 countries by total damage</p>
                                    </div>
                                </div>
                                
                                <div className="w-full h-96 bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-4">
                                    {isDataLoading ? (
                                        <div className="flex items-center justify-center h-full">
                                            <div className="text-center">
                                                <ArrowPathIcon className="h-8 w-8 text-emerald-500 mx-auto mb-2 animate-spin" />
                                                <p className="text-emerald-600">Calculating economic damage...</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <ResponsiveContainer>
                                            <BarChart data={economicDamageData} layout="vertical" margin={{ left: 30 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#a7f3d0" />
                                                <XAxis type="number" hide />
                                                <YAxis 
                                                    dataKey="name" 
                                                    type="category" 
                                                    width={100} 
                                                    tick={{ fill: '#065f46', fontSize: 12 }} 
                                                />
                                                <Tooltip 
                                                    formatter={(value: number) => `$${value.toLocaleString()}M`} 
                                                    cursor={{ fill: '#d1fae5' }}
                                                    contentStyle={{ 
                                                        backgroundColor: 'white', 
                                                        border: 'none',
                                                        borderRadius: '12px',
                                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                                                    }} 
                                                />
                                                <Bar 
                                                    dataKey="value" 
                                                    name="Damage (Millions USD)" 
                                                    fill="url(#damageGradient)"
                                                    radius={[0, 4, 4, 0]}
                                                />
                                                <defs>
                                                    <linearGradient id="damageGradient" x1="0" y1="0" x2="1" y2="0">
                                                        <stop offset="0%" stopColor="#10b981" />
                                                        <stop offset="100%" stopColor="#059669" />
                                                    </linearGradient>
                                                </defs>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DisasterForecasterPage;

