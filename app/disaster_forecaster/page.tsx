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
        // ... (Auth checks remain the same) ...
        if (!isSignedIn || !user) { /* ... */ return; }
        const authToken = localStorage.getItem("authToken");
        if (!authToken) { /* ... */ return; }

        setIsLoading(true);
        setError(null);
        setResults(null);
        setMapLocations([]);

        try {
            const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/disaster/predict`;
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
        <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-12">
                    <FaCloudversify className="mx-auto h-12 w-12 text-cyan-400 mb-4" />
                    <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                        Disaster Analytics Dashboard
                    </h1>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
                    <div className="lg:col-span-2 bg-slate-800/50 rounded-2xl p-8 shadow-2xl border border-slate-700">
                        <h2 className="text-2xl font-bold mb-6 text-center">Risk Forecaster</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="country" className="block text-sm font-medium text-slate-300 mb-2">Country</label>
                                <select id="country" name="country" value={formData.country} onChange={handleCountryChange} required disabled={isDataLoading} className="w-full bg-slate-900/70 border border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-cyan-500 transition-colors disabled:opacity-50">
                                    <option value="">{isDataLoading ? "Loading..." : "Select a Country"}</option>
                                    {countries.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="year" className="block text-sm font-medium text-slate-300 mb-2">Year</label>
                                <input type="number" id="year" name="year" value={formData.year} onChange={handleInputChange} placeholder="e.g., 2025" required className="w-full bg-slate-900/70 border border-slate-600 rounded-lg px-4 py-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="month" className="block text-sm font-medium text-slate-300 mb-2">Month</label>
                                    <input type="number" id="month" name="month" value={formData.month} onChange={handleInputChange} min="1" max="12" placeholder="1-12" required className="w-full bg-slate-900/70 border border-slate-600 rounded-lg px-4 py-2" />
                                </div>
                                <div>
                                    <label htmlFor="day" className="block text-sm font-medium text-slate-300 mb-2">Day</label>
                                    <input type="number" id="day" name="day" value={formData.day} onChange={handleInputChange} min="1" max="31" placeholder="1-31" required className="w-full bg-slate-900/70 border border-slate-600 rounded-lg px-4 py-2" />
                                </div>
                            </div>
                            <button type="submit" disabled={isLoading || isDataLoading || !isSignedIn} className="w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all mt-6">
                                {isDataLoading ? 'Loading Data...' : isLoading ? (<><ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" /> Forecasting...</>) : !isSignedIn ? (<><LogIn className="h-5 w-5 mr-2" />Sign in to Forecast</>) : 'Forecast Risk'}
                            </button>
                        </form>
                    </div>
                    <div className="lg:col-span-3">
                        {isLoading && <div className="h-full flex items-center justify-center text-center p-8 bg-slate-800/50 rounded-2xl"><ArrowPathIcon className="h-8 w-8 mx-auto animate-spin" /><p className="ml-4">Forecasting...</p></div>}
                        {error && <div className="text-center p-8 bg-red-900/30 rounded-lg"><p>{error}</p></div>}
                        {results && (
                            <div className="space-y-8">
                                <div className="bg-slate-800/50 rounded-2xl p-6">
                                    <h3 className="text-xl font-bold text-center mb-4">Forecast for {formData.country}</h3>
                                    <div className="w-full h-80">
                                        <ResponsiveContainer>
                                            <BarChart data={results}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                                <XAxis dataKey="name" stroke="#94a3b8" /> <YAxis unit="%" stroke="#94a3b8" />
                                                <Tooltip contentStyle={{ backgroundColor: '#1e293b' }} />
                                                <Bar dataKey="probability">
                                                    {results.map((entry) => <Cell key={entry.name} fill={DISASTER_COLORS[entry.name as keyof typeof DISASTER_COLORS]} />)}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                {mapLocations.length > 0 && (
                                    <div className="bg-slate-800/50 rounded-2xl p-6">
                                        <h3 className="text-xl font-bold text-center mb-4">Historical Disaster Locations</h3>
                                        <div className="h-[400px] w-full rounded-lg overflow-hidden border-2 border-slate-700">
                                            <MapComponent locations={mapLocations} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {!isLoading && !results && !error && (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-slate-800/50 rounded-2xl">
                                <FaChartBar className="h-16 w-16 text-slate-500 mb-4" />
                                <h3 className="text-2xl font-bold text-slate-300">Your Forecast Awaits</h3>
                                <p className="text-slate-400 mt-2">Fill out the form to see the predicted risk probabilities and a map of historical events.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-20 pt-10 border-t border-slate-700">
                    <h2 className="text-3xl font-bold text-center mb-10">Global Disaster Insights (1970-2021)</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <div className="bg-slate-800/50 rounded-2xl p-8">
                            <h3 className="text-xl font-semibold mb-4 flex items-center"><FaExclamationTriangle className="mr-2 text-amber-400" />Top 10 Countries by Risk Index</h3>
                            <div className="w-full h-96">
                                {isDataLoading ? <p>Calculating...</p> :
                                    <ResponsiveContainer>
                                        <BarChart data={countryRiskData} layout="vertical" margin={{ left: 30 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8' }} />
                                            <Tooltip cursor={{ fill: '#334155' }} contentStyle={{ backgroundColor: '#1e293b' }} />
                                            <Bar dataKey="value" name="Risk Score" fill="#fbbf24" />
                                        </BarChart>
                                    </ResponsiveContainer>}
                            </div>
                        </div>
                        <div className="bg-slate-800/50 rounded-2xl p-8">
                            <h3 className="text-xl font-semibold mb-4 flex items-center"><FaDollarSign className="mr-2 text-emerald-400" />Top 10 Countries by Economic Damage</h3>
                            <div className="w-full h-96">
                                {isDataLoading ? <p>Calculating...</p> :
                                    <ResponsiveContainer>
                                        <BarChart data={economicDamageData} layout="vertical" margin={{ left: 30 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8' }} />
                                            <Tooltip formatter={(value: number) => `$${value.toLocaleString()}M`} contentStyle={{ backgroundColor: '#1e293b' }} />
                                            <Bar dataKey="value" name="Damage (Millions USD)" fill="#34d399" />
                                        </BarChart>
                                    </ResponsiveContainer>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DisasterForecasterPage;

