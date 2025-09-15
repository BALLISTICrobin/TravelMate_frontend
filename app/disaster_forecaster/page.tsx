"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import axios from 'axios';
import Papa from 'papaparse';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { FaCloudversify, FaExclamationTriangle, FaDollarSign, FaChartBar, FaChartLine } from 'react-icons/fa';
import { ArrowPathIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';
import { useAuth } from "@/hooks/GoogleAuthProvider";
import { useToast } from "@/components/ui/use-toast";
import { LogIn } from "lucide-react";
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { SignInButton } from '@/components/auth/sign-in-modal';

// --- Type Definitions ---
interface FormData { year: string; country: string; region: string; continent: string; month: string; day: string; }
interface ApiResponse { Flood: string; Landslide: string; Storm: string; Wildfire: string; }
interface ChartData { name: string; probability: number; }
interface DisasterData { Country: string; Region: string; Continent: string; Location: string; 'Disaster Type': string; 'Disaster Subtype': string; 'Total Affected'?: string; "Total Damages ('000 US$)": string; Latitude: string; Longitude: string; Year: string; }
interface MapLocation { position: [number, number]; popupText: string; disasterType: string; disasterSubtype: string; }
interface CountryStat { name: string; value: number; }
interface TrendData { year: string; Flood: number; Storm: number; Landslide: number; Wildfire: number; }

// UPDATED: New type definition to match your JSON response
interface Article {
    article_id: string;
    title: string;
    link: string;
    description: string | null;
    pubDate: string;
    image_url: string | null;
    source_name: string;
    sentimentAnalysis: {
        label: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
        score: number;
    } | null;
}


const DISASTER_COLORS = { Flood: '#3b82f6', Storm: '#8b5cf6', Landslide: '#a16207', Wildfire: '#ef4444' };

// --- Custom Chart Tooltip Component ---
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-3 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg shadow-lg">
                <p className="label text-base font-bold text-white mb-2">{`Year: ${label}`}</p>
                {payload.map((pld: any) => (
                    <p key={pld.dataKey} style={{ color: pld.color }} className="text-sm font-medium">
                        {`${pld.name}: ${pld.value.toLocaleString()}`}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

// --- Historical Trend Chart Component ---
const HistoricalTrendChart = ({ data }: { data: TrendData[] }) => (
    <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
                <linearGradient id="colorFlood" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={DISASTER_COLORS.Flood} stopOpacity={0.7} /><stop offset="95%" stopColor={DISASTER_COLORS.Flood} stopOpacity={0} /></linearGradient>
                <linearGradient id="colorStorm" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={DISASTER_COLORS.Storm} stopOpacity={0.7} /><stop offset="95%" stopColor={DISASTER_COLORS.Storm} stopOpacity={0} /></linearGradient>
                <linearGradient id="colorLandslide" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={DISASTER_COLORS.Landslide} stopOpacity={0.7} /><stop offset="95%" stopColor={DISASTER_COLORS.Landslide} stopOpacity={0} /></linearGradient>
                <linearGradient id="colorWildfire" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={DISASTER_COLORS.Wildfire} stopOpacity={0.7} /><stop offset="95%" stopColor={DISASTER_COLORS.Wildfire} stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="year" stroke="#64748b" tickLine={false} axisLine={false} interval="preserveStartEnd" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} stroke="#64748b" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={30} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3' }} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Area type="monotone" dataKey="Flood" stroke={DISASTER_COLORS.Flood} fillOpacity={1} fill="url(#colorFlood)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} />
            <Area type="monotone" dataKey="Storm" stroke={DISASTER_COLORS.Storm} fillOpacity={1} fill="url(#colorStorm)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} />
            <Area type="monotone" dataKey="Landslide" stroke={DISASTER_COLORS.Landslide} fillOpacity={1} fill="url(#colorLandslide)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} />
            <Area type="monotone" dataKey="Wildfire" stroke={DISASTER_COLORS.Wildfire} fillOpacity={1} fill="url(#colorWildfire)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} />
        </AreaChart>
    </ResponsiveContainer>
);

// --- UPDATED News Card Component ---
const NewsCard = ({ article }: { article: Article }) => {
    const postDate = new Date(article.pubDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    const sentimentColor = article.sentimentAnalysis ? {
        POSITIVE: 'text-green-700 bg-green-100 border-green-200',
        NEGATIVE: 'text-red-700 bg-red-100 border-red-200',
        NEUTRAL: 'text-gray-700 bg-gray-100 border-gray-200',
    }[article.sentimentAnalysis.label] : '';

    return (
        <div className="p-4 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-lg h-full flex flex-col">
            {article.image_url && (
                <img src={article.image_url} alt={article.title} className="w-full h-40 object-cover rounded-lg mb-3" />
            )}
            <div className="flex-grow">
                <div className="flex justify-between items-center mb-1">
                    <p className="text-xs font-semibold text-purple-600">{article.source_name}</p>
                    {article.sentimentAnalysis && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${sentimentColor}`}>
                            {article.sentimentAnalysis.label}
                        </span>
                    )}
                </div>
                <h3 className="font-bold text-gray-800 mb-2 leading-tight line-clamp-2">{article.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-3">{article.description}</p>
            </div>
            <div className="flex justify-between items-center mt-4 text-xs text-gray-400">
                <span>{postDate}</span>
                <a href={article.link} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline font-medium">Read More</a>
            </div>
        </div>
    );
};

// --- NEW Sentiment Banner Component ---
const SentimentBanner = ({ articles }: { articles: Article[] }) => {
    const articlesWithSentiment = articles.filter(article => article.sentimentAnalysis);

    if (articlesWithSentiment.length === 0) {
        return (
            <div className={`p-6 rounded-2xl mb-6 bg-gray-100 text-gray-800 border-gray-200 border`}>
                <h4 className="text-xl font-bold text-center mb-1">
                    😐 Neutral
                </h4>
                <p className="text-center text-sm mb-4">Sentiment analysis is not available for recent news.</p>
            </div>
        );
    }

    const sentimentCounts = articlesWithSentiment.reduce((acc, article) => {
        if (article.sentimentAnalysis) {
            const label = article.sentimentAnalysis.label;
            acc[label] = (acc[label] || 0) + 1;
        }
        return acc;
    }, {} as Record<'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', number>);

    const total = articlesWithSentiment.length;
    const positivePercent = Math.round(((sentimentCounts.POSITIVE || 0) / total) * 100);
    const negativePercent = Math.round(((sentimentCounts.NEGATIVE || 0) / total) * 100);
    const neutralPercent = 100 - positivePercent - negativePercent;

    let overallSentiment = 'Neutral';
    let overallColor = 'bg-gray-100 text-gray-800 border-gray-200';
    let overallIcon = '😐'; // Default icon
    let overallText = "The general sentiment from recent news is neutral.";

    if (positivePercent > negativePercent && positivePercent >= 40) {
        overallSentiment = 'Positive Vibes';
        overallColor = 'bg-green-50 text-green-800 border-green-200';
        overallIcon = '😊';
        //overallText = `The news from ${articlesWithSentiment[0]?.source_name.split(' ')[0]} has a generally positive outlook.`;
    } else if (negativePercent > positivePercent && negativePercent >= 40) {
        overallSentiment = 'Negative Vibes';
        overallColor = 'bg-red-50 text-red-800 border-red-200';
        overallIcon = '😟';
        //overallText = `Recent news from ${articlesWithSentiment[0]?.source_name.split(' ')[0]} carries a negative sentiment.`;
    }

    return (
        <div className={`p-6 rounded-2xl mb-6 ${overallColor} border`}>
            <h4 className="text-xl font-bold text-center mb-1">
                {overallIcon} {overallSentiment}
            </h4>
            <p className="text-center text-sm mb-4">{overallText}</p>
            <div className="flex justify-around items-center text-center">
                <div>
                    <p className="text-3xl font-bold text-green-600">{positivePercent}%</p>
                    <p className="text-xs font-medium">Positive</p>
                </div>
                <div>
                    <p className="text-3xl font-bold text-gray-600">{neutralPercent}%</p>
                    <p className="text-xs font-medium">Neutral</p>
                </div>
                <div>
                    <p className="text-3xl font-bold text-red-600">{negativePercent}%</p>
                    <p className="text-xs font-medium">Negative</p>
                </div>
            </div>
        </div>
    );
};


// --- UPDATED News Carousel Component ---
const NewsCarousel = ({ country }: { country: string }) => {
    const [articles, setArticles] = useState<Article[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: false })] as any);

    const scrollPrev = useCallback(() => {
        if (emblaApi) {
            emblaApi.scrollPrev();
            (emblaApi.plugins().autoplay as any).reset();
        }
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (emblaApi) {
            emblaApi.scrollNext();
            (emblaApi.plugins().autoplay as any).reset();
        }
    }, [emblaApi]);

    useEffect(() => {
        // Return early if no country is selected
        if (!country) return;

        const fetchNews = async () => {
            setIsLoading(true);
            // Reset articles for the new selection
            setArticles([]);

            try {
                const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
                if (!backendUrl) {
                    throw new Error("Backend URL is not configured.");
                }

                const url = `${backendUrl}/api/v1/news?country=${encodeURIComponent(country)}`;
                const response = await fetch(url);

                if (!response.ok) {
                    const errorBody = await response.text();
                    throw new Error(`Failed to fetch news. Status: ${response.status} - ${errorBody}`);
                }

                const items = await response.json();
                console.log("Fetched news items:", items);

                // --- Simplified and Corrected Data Transformation ---
                // This maps the incoming data (with snake_case) to the frontend's Article interface.
                const transformedArticles = items
                    .map((item: any): Article | null => {
                        // Guard against invalid items using the correct 'article_id' field.
                        if (!item || !item.article_id) {
                            return null;
                        }

                        return {
                            article_id: item.article_id,
                            title: item.title,
                            link: item.link,
                            description: item.description,
                            pubDate: item.pubDate,
                            image_url: item.image_url,
                            source_name: item.source_id,
                            // Directly use the sentiment object from the backend, defaulting to null.
                            sentimentAnalysis: item.sentimentAnalysis || null,
                        };
                    })
                    // Filter out any items that failed validation (returned as null).
                    .filter((article: Article | null): article is Article => article !== null);

                setArticles(transformedArticles);

            } catch (error) {
                // Log any errors that occur during the fetch process.
                console.error("Failed to fetch and process news:", error);
            } finally {
                // Ensure the loading state is turned off, even if an error occurred.
                setIsLoading(false);
            }
        };

        fetchNews();
    }, [country]); // This effect re-runs whenever the 'country' prop changes.

    if (isLoading) {
        return <div className="text-center p-8 text-gray-500">Fetching latest news...</div>;
    }
    if (articles.length === 0) {
        return <div className="text-center p-8 text-gray-500">No recent news found for {country}.</div>;
    }

    return (
        <div>
            <SentimentBanner articles={articles} />
            <div className="relative group">
                <div className="overflow-hidden" ref={emblaRef}>
                    <div className="flex">
                        {/* Use the new `article_id` for a stable key */}
                        {articles.map((article) => (
                            <div className="flex-grow-0 flex-shrink-0 w-full md:w-1/2 lg:w-1/3 p-2" key={article.article_id || article.link}>
                                <NewsCard article={article} />
                            </div>
                        ))}
                    </div>
                </div>
                <button
                    className="absolute top-1/2 -translate-y-1/2 -left-4 z-10 p-2 bg-white/80 rounded-full shadow-lg hover:bg-white transition-opacity opacity-0 group-hover:opacity-100"
                    onClick={scrollPrev}
                ><ChevronLeftIcon className="h-6 w-6 text-gray-800" /></button>
                <button
                    className="absolute top-1/2 -translate-y-1/2 -right-4 z-10 p-2 bg-white/80 rounded-full shadow-lg hover:bg-white transition-opacity opacity-0 group-hover:opacity-100"
                    onClick={scrollNext}
                ><ChevronRightIcon className="h-6 w-6 text-gray-800" /></button>
            </div>
        </div>
    );
};

// --- Main Component ---
const DisasterForecasterPage = () => {
    // --- State Management ---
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
    const [historicalTrendData, setHistoricalTrendData] = useState<TrendData[]>([]);

    const { isSignedIn, user } = useAuth();
    const { toast } = useToast();
    const MapComponent = useMemo(() => dynamic(() => import('@/components/MapComponent'), {
        ssr: false,
        loading: () => <p className="text-center text-slate-400">Loading map...</p>
    }), []);

    // --- Data Fetching and Global Analytics ---
    useEffect(() => {
        const fetchAndProcessData = async () => {
            setIsDataLoading(true);
            try {
                const response = await fetch('/1970-2021_DISASTERS.xlsx - emdat data.csv');
                const csvText = await response.text();
                Papa.parse<DisasterData>(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (result: Papa.ParseResult<DisasterData>) => {
                        const data = result.data.filter((d: DisasterData) => d.Country && d.Year);
                        setAllDisasterData(data);
                        const countryMap = new Map<string, { region: string; continent: string }>();
                        const uniqueCountries = new Set<string>();
                        data.forEach((row: DisasterData) => {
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
                if (!riskMap.has(country)) { riskMap.set(country, { frequency: 0, impact: 0 }); }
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
                    damageMap.set(country, (damageMap.get(country) || 0) + damage);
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

    // --- Hook to Calculate Historical Trends ---
    useEffect(() => {
        if (!formData.country || allDisasterData.length === 0) {
            setHistoricalTrendData([]);
            return;
        }
        const countryData = allDisasterData.filter(d => d.Country === formData.country);
        const yearlyCounts: { [year: string]: { Flood: number; Storm: number; Landslide: number; Wildfire: number; } } = {};
        const disasterTypes = ['Flood', 'Storm', 'Landslide', 'Wildfire'];
        countryData.forEach(row => {
            const year = row.Year;
            const type = row['Disaster Type'];
            if (!yearlyCounts[year]) {
                yearlyCounts[year] = { Flood: 0, Storm: 0, Landslide: 0, Wildfire: 0 };
            }
            if (disasterTypes.includes(type)) {
                yearlyCounts[year][type as keyof typeof yearlyCounts[string]]++;
            }
        });
        const trendData: TrendData[] = Object.keys(yearlyCounts).sort().map(year => ({
            year,
            ...yearlyCounts[year]
        }));
        setHistoricalTrendData(trendData);
    }, [formData.country, allDisasterData]);

    // --- Event Handlers ---
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const country = e.target.value;
        const relatedData = locationData.get(country);
        setFormData(prev => ({ ...prev, country, region: relatedData?.region || '', continent: relatedData?.continent || '' }));
        setResults(null);
        setMapLocations([]);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isSignedIn || !user) {
            toast({ title: "Authentication Required", description: "Please sign in to use the forecaster.", variant: "destructive" });
            return;
        }
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
            toast({ title: "Authentication Error", description: "Your session is invalid. Please sign in again.", variant: "destructive" });
            return;
        }
        setIsLoading(true);
        setError(null);
        setResults(null);
        setMapLocations([]);
        try {
            const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/disaster/predict`;
            const response = await axios.post<ApiResponse>(backendUrl, formData, {
                headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json' },
            });
            const apiResponse = response.data;
            const chartData = Object.entries(apiResponse).map(([name, value]) => ({
                name, probability: parseFloat(value.replace('%', '')),
            }));
            setResults(chartData);
            const locations = allDisasterData
                .filter(row => row.Country === formData.country && row.Latitude && row.Longitude)
                .map(row => ({
                    position: [parseFloat(row.Latitude), parseFloat(row.Longitude)] as [number, number],
                    popupText: row.Location || 'N/A',
                    disasterType: row['Disaster Type'] || 'N/A',
                    disasterSubtype: row['Disaster Subtype'] || 'Not specified'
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

    // --- Render Logic ---
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 text-gray-800 relative overflow-hidden">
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
                        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent mb-6">Disaster Forecaster</h1>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">Predict natural disaster risks with advanced AI analytics. Explore historical data and get informed insights for your location.</p>
                        <div className="flex items-center justify-center gap-8 mt-8 text-sm text-gray-500">
                            <div className="flex items-center gap-2"><FaExclamationTriangle className="w-4 h-4 text-amber-500" /><span>Risk Analysis</span></div>
                            <div className="flex items-center gap-2"><FaChartBar className="w-4 h-4 text-blue-500" /><span>Historical Data</span></div>
                            <div className="flex items-center gap-2"><FaDollarSign className="w-4 h-4 text-green-500" /><span>Economic Impact</span></div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
                        {/* --- Form Section --- */}
                        <div className="lg:col-span-2 backdrop-blur-sm bg-white/60 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Risk Forecaster</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="country" className="block text-sm font-medium text-gray-600 mb-2">Country</label>
                                    <select id="country" name="country" value={formData.country} onChange={handleCountryChange} required disabled={isDataLoading} className="w-full bg-white/70 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 transition-colors disabled:opacity-50 text-gray-800">
                                        <option value="">{isDataLoading ? "Loading Data..." : "Select a Country"}</option>
                                        {countries.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="year" className="block text-sm font-medium text-gray-600 mb-2">Year</label>
                                        <input type="number" id="year" name="year" value={formData.year} onChange={handleInputChange} placeholder="e.g., 2025" required className="w-full bg-white/70 border border-gray-300 rounded-lg px-4 py-2" />
                                    </div>
                                    <div>
                                        <label htmlFor="month" className="block text-sm font-medium text-gray-600 mb-2">Month</label>
                                        <input type="number" id="month" name="month" value={formData.month} onChange={handleInputChange} min="1" max="12" placeholder="1-12" required className="w-full bg-white/70 border border-gray-300 rounded-lg px-4 py-2" />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="day" className="block text-sm font-medium text-gray-600 mb-2">Day</label>
                                    <input type="number" id="day" name="day" value={formData.day} onChange={handleInputChange} min="1" max="31" placeholder="1-31" required className="w-full bg-white/70 border border-gray-300 rounded-lg px-4 py-2" />
                                </div>
                                {!isSignedIn ? (
                                    <SignInButton className="w-full flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition-all mt-6 shadow-lg shadow-purple-500/20">
                                        <LogIn className="h-5 w-5 mr-2" />Sign in to Forecast
                                    </SignInButton>
                                ) : (
                                    <button type="submit" disabled={isLoading || isDataLoading} className="w-full flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all mt-6 shadow-lg shadow-purple-500/20">
                                        {isDataLoading ? 'Loading Data...' : isLoading ? (<><ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" /> Forecasting...</>) : 'Forecast Risk'}
                                    </button>
                                )}
                            </form>
                        </div>

                        {/* --- Results Section --- */}
                        <div className="lg:col-span-3">
                            {isLoading && (
                                <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-12">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mb-6"><ArrowPathIcon className="h-8 w-8 text-white animate-spin" /></div>
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">Analyzing Data</h3><p className="text-gray-600">Generating disaster risk forecast...</p>
                                    </div>
                                </div>
                            )}
                            {error && (
                                <div className="backdrop-blur-sm bg-red-50/90 border border-red-200/50 shadow-xl rounded-3xl p-8">
                                    <div className="text-center">
                                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><FaExclamationTriangle className="h-8 w-8 text-red-500" /></div>
                                        <h3 className="text-lg font-semibold text-red-800 mb-2">Forecast Error</h3><p className="text-red-600">{error}</p>
                                    </div>
                                </div>
                            )}
                            {!isLoading && !results && !error && !formData.country && (
                                <div className="h-full flex flex-col items-center justify-center text-center backdrop-blur-sm bg-white/60 border border-white/20 shadow-xl rounded-3xl p-12">
                                    <FaChartBar className="h-16 w-16 text-gray-400 mb-4" />
                                    <h3 className="text-2xl font-bold text-gray-700">Your Analytics Await</h3>
                                    <p className="text-gray-500 mt-2 max-w-sm">Select a country and get a forecast to see detailed risk analysis, historical trends, and more.</p>
                                </div>
                            )}
                            {formData.country && !results && !isLoading && !error && (
                                <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-6 space-y-8">
                                    {historicalTrendData.length > 0 ? (
                                        <div>
                                            <h3 className="text-xl font-bold text-center mb-4 text-gray-800 flex items-center justify-center"><FaChartLine className="mr-2" /> Historical Trends for {formData.country}</h3>
                                            <div className="w-full h-80"><HistoricalTrendChart data={historicalTrendData} /></div>
                                        </div>
                                    ) : <div className="text-center p-8"><p>No historical trend data available for {formData.country}.</p></div>}
                                    {/* --- News Carousel --- */}
                                    <div className="mt-8">
                                        <h3 className="text-xl font-bold text-center mb-4 text-gray-800">Latest News on {formData.country}</h3>
                                        <NewsCarousel country={formData.country} />
                                    </div>
                                </div>
                            )}
                            {results && (
                                <div className="space-y-8">
                                    <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-6">
                                        <h3 className="text-xl font-bold text-center mb-4 text-gray-800">Forecast for {formData.country}</h3>
                                        <div className="w-full h-80"><ResponsiveContainer><BarChart data={results}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" stroke="#64748b" /> <YAxis unit="%" stroke="#64748b" /><Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0' }} /><Bar dataKey="probability">{results.map((entry) => <Cell key={entry.name} fill={DISASTER_COLORS[entry.name as keyof typeof DISASTER_COLORS]} />)}</Bar></BarChart></ResponsiveContainer></div>
                                    </div>
                                    {/* --- Live News Carousel --- */}
                                    <div>
                                        <h3 className="text-xl font-bold text-center mb-4 text-gray-800">Latest News on {formData.country}</h3>
                                        <NewsCarousel country={formData.country} />
                                    </div>
                                    {historicalTrendData.length > 0 && (
                                        <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-6">
                                            <h3 className="text-xl font-bold text-center mb-4 text-gray-800 flex items-center justify-center"><FaChartLine className="mr-2" /> Historical Trends for {formData.country}</h3>
                                            <div className="w-full h-80"><HistoricalTrendChart data={historicalTrendData} /></div>
                                        </div>
                                    )}
                                    {mapLocations.length > 0 && (
                                        <div className="backdrop-blur-sm bg-white/90 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-6">
                                            <h3 className="text-xl font-bold text-center mb-4 text-gray-800">Historical Locations</h3>
                                            <div className="h-[400px] w-full rounded-lg overflow-hidden border-2 border-gray-200"><MapComponent locations={mapLocations} /></div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Global Analytics Section */}
                <div className="mt-20 pt-16 border-t border-purple-200/50">
                    <h2 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent">Global Insights (1970-2021)</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <div className="backdrop-blur-sm bg-white/60 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                            <h3 className="text-xl font-semibold mb-4 flex items-center text-gray-800"><FaExclamationTriangle className="mr-2 text-amber-500" />Top 10 Countries by Risk Index</h3>
                            <div className="w-full h-96">
                                {isDataLoading ? <p className="text-center">Calculating...</p> :
                                    <ResponsiveContainer>
                                        <BarChart data={countryRiskData} layout="vertical" margin={{ left: 30 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#475569' }} />
                                            <Tooltip cursor={{ fill: '#f0f9ff' }} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0' }} />
                                            <Bar dataKey="value" name="Risk Score" fill="#f59e0b" />
                                        </BarChart>
                                    </ResponsiveContainer>}
                            </div>
                        </div>
                        <div className="backdrop-blur-sm bg-white/60 border border-white/20 shadow-2xl shadow-purple-500/10 rounded-3xl p-8">
                            <h3 className="text-xl font-semibold mb-4 flex items-center text-gray-800"><FaDollarSign className="mr-2 text-green-500" />Top 10 Countries by Economic Damage</h3>
                            <div className="w-full h-96">
                                {isDataLoading ? <p className="text-center">Calculating...</p> :
                                    <ResponsiveContainer>
                                        <BarChart data={economicDamageData} layout="vertical" margin={{ left: 30 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#475569' }} />
                                            <Tooltip formatter={(value: number) => `$${value.toLocaleString()}M`} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0' }} />
                                            <Bar dataKey="value" name="Damage (Millions USD)" fill="#22c55e" />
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
