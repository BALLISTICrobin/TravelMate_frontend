"use client"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Calendar, Users, Star, Clock, ExternalLink, Plane, Car, Train, Bus } from 'lucide-react';
import Image from 'next/image';
import { ItineraryResponse, ItineraryItem } from '@/lib/types';
import { TripMap, RoutePoint } from '@/components/map/trip-map';
import { geocodePlace } from '@/lib/geo';
import React from 'react';

interface ItineraryDisplayProps {
  itinerary: ItineraryResponse;
  showOverview?: boolean;
  showEmbeddedMap?: boolean;
}

const getItemIcon = (type?: string) => {
  switch (type) {
    case 'accommodation':
      return '🏨';
    case 'restaurant':
      return '🍽️';
    case 'attraction':
      return '🎯';
    case 'activity':
      return '🎪';
    case 'travel':
      return '🚗';
    default:
      return '📍';
  }
};

const getModeIcon = (mode?: string) => {
  switch (mode?.toLowerCase()) {
    case 'plane':
    case 'flight':
      return <Plane className="w-4 h-4" />;
    case 'train':
      return <Train className="w-4 h-4" />;
    case 'bus':
      return <Bus className="w-4 h-4" />;
    case 'car':
    case 'drive':
      return <Car className="w-4 h-4" />;
    default:
      return <MapPin className="w-4 h-4" />;
  }
};

const ItemCard: React.FC<{ item: ItineraryItem; onImageClick?: (src: string) => void }> = ({ item, onImageClick }) => {
  return (
    <Card className="mb-4 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Item Image */}
          {item.image_url && (
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={item.image_url}
                  alt={item.name || 'Activity'}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover cursor-zoom-in"
                  onClick={() => onImageClick?.(item.image_url!)}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}
          
          {/* Item Details */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getItemIcon(item.type)}</span>
                <h4 className="font-semibold text-gray-900">{item.name}</h4>
                {item.type && (
                  <Badge variant="secondary" className="text-xs">
                    {item.type}
                  </Badge>
                )}
              </div>
              
              {item.rating && (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{item.rating}</span>
                  {item.reviews_count && (
                    <span className="text-gray-400">({item.reviews_count})</span>
                  )}
                </div>
              )}
            </div>
            
            <p className="text-gray-600 text-sm mb-3">{item.description}</p>
            
            {/* Additional Info */}
            <div className="flex flex-wrap gap-4 text-xs text-gray-500">
              {item.price_per_night && (
                <span className="flex items-center gap-1">
                  💰 {item.price_per_night}
                </span>
              )}
              
              {item.duration && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.duration}
                </span>
              )}
              
              {item.from && item.to && (
                <span className="flex items-center gap-1">
                  {getModeIcon(item.mode)}
                  {item.from} → {item.to}
                </span>
              )}
            </div>
            
            {/* Booking Link */}
            {item.booking_link && (
              <div className="mt-3">
                <Button size="sm" variant="outline" asChild>
                  <a href={item.booking_link} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Book Now
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

// Helper function to extract location names from text
const extractLocationFromText = (text: string): string | null => {
  // Common patterns for location extraction
  const patterns = [
    /(?:in|at|to|visit|explore)\s+([A-Z][a-zA-Z\s]+?)(?:[,.]|$)/gi,
    /([A-Z][a-zA-Z\s]+(?:District|Street|Park|Temple|Museum|Tower|Station|Market))/gi,
    /([A-Z][a-zA-Z\s]{2,20})/g // Generic capitalized words
  ];
  
  for (const pattern of patterns) {
    const matches = Array.from(text.matchAll(pattern));
    if (matches.length > 0) {
      const location = matches[0][1]?.trim();
      if (location && location.length > 2 && location.length < 50) {
        return location;
      }
    }
  }
  return null;
};

export const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, showOverview = true, showEmbeddedMap = true }) => {
  const { overview, days } = itinerary;

  // Build route points (best-effort: use item names as labels; coordinates require geocoding upstream)
  const [routePoints, setRoutePoints] = React.useState<RoutePoint[]>([]);
  const [routeLoading, setRouteLoading] = React.useState(true);

  React.useEffect(() => {
    let aborted = false;
    const controller = new AbortController();
    
    const buildRoutePoints = async () => {
      try {
        setRouteLoading(true);
        console.log('ItineraryDisplay: Building route points from days:', days);
        const points: RoutePoint[] = [];
        const processedLocations = new Set<string>(); // Avoid duplicates
        
        // First, try to add the main destination if available
        if (overview.destination) {
          const geo = await geocodePlace(overview.destination, controller.signal);
          if (geo && !aborted) {
            points.push({ name: overview.destination, ...geo });
            processedLocations.add(overview.destination.toLowerCase());
          }
        }
        
        // Then add points from each day
        for (const d of days) {
          if (aborted) break;
          
          console.log(`Day ${d.day_number}:`, d.title, 'items:', d.items?.length || 0);
          
          let locationFound = false;
          
          // Try to find travel destinations first
          const travelItem = d.items?.find((i) => i.type === 'travel' && i.to);
          if (travelItem?.to && !processedLocations.has(travelItem.to.toLowerCase())) {
            const geo = await geocodePlace(travelItem.to, controller.signal);
            if (geo && !aborted) {
              points.push({ name: travelItem.to, ...geo });
              processedLocations.add(travelItem.to.toLowerCase());
              console.log('Added travel destination:', travelItem.to);
              locationFound = true;
            }
          }
          
          // If no travel destination, try to extract location from day title
          if (!locationFound && d.title) {
            const location = extractLocationFromText(d.title);
            if (location && !processedLocations.has(location.toLowerCase())) {
              const geo = await geocodePlace(location, controller.signal);
              if (geo && !aborted) {
                points.push({ name: location, ...geo });
                processedLocations.add(location.toLowerCase());
                console.log('Added location from title:', location);
                locationFound = true;
              }
            }
          }
          
          // Fall back to extracting location from activity names/descriptions
          if (!locationFound && d.items) {
            for (const item of d.items) {
              if (aborted) break;
              
              let location: string | null = null;
              
              // Try to extract from item name
              if (item.name) {
                location = extractLocationFromText(item.name);
              }
              
              // If no location from name, try description
              if (!location && item.description) {
                location = extractLocationFromText(item.description);
              }
              
              if (location && !processedLocations.has(location.toLowerCase())) {
                const geo = await geocodePlace(location, controller.signal);
                if (geo && !aborted) {
                  points.push({ name: location, ...geo });
                  processedLocations.add(location.toLowerCase());
                  console.log('Added extracted location:', location);
                  break; // Only one location per day
                }
              }
            }
          }
        }
        
        console.log('ItineraryDisplay: Final route points:', points);
        if (!aborted) {
          setRoutePoints(points);
        }
      } catch (error) {
        console.error('Error building route points:', error);
      } finally {
        if (!aborted) {
          setRouteLoading(false);
        }
      }
    };
    
    buildRoutePoints();
    
    return () => {
      aborted = true;
      controller.abort();
    };
  }, [days, overview.destination]);

  const gridCols = showEmbeddedMap ? 'lg:grid-cols-3' : 'lg:grid-cols-2';

  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [lightboxSrc, setLightboxSrc] = React.useState<string | null>(null);

  return (
    <div className={`grid grid-cols-1 ${gridCols} gap-6`}>
      <div className="lg:col-span-2 space-y-6">
        {/* Overview Section */}
        {showOverview && (
        <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <MapPin className="w-5 h-5 text-teal-600" />
            Trip Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Photo Collage */}
          {overview.image_urls && overview.image_urls.length > 0 && (
            <div className="mb-4 grid grid-cols-5 grid-rows-2 gap-2 rounded-xl overflow-hidden">
              {/* Large left image */}
              <div className="col-span-3 row-span-2">
                <Image
                  src={overview.image_urls[0]}
                  alt={overview.destination || 'Trip destination'}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover cursor-zoom-in"
                  onClick={() => { setLightboxSrc(overview.image_urls?.[0] || null); setLightboxOpen(true); }}
                />
              </div>
              {/* Right thumbnails */}
              {overview.image_urls.slice(1, 5).map((url, idx) => (
                <div key={idx} className="col-span-2 h-28">
                  <Image
                    src={url}
                    alt={`Photo ${idx + 2}`}
                    width={400}
                    height={200}
                    className="w-full h-full object-cover cursor-zoom-in"
                    onClick={() => { setLightboxSrc(url); setLightboxOpen(true); }}
                  />
                </div>
              ))}
            </div>
          )}
          
      <div className="grid md:grid-cols-3 gap-4 mb-4">
            {overview.destination && (
              <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 text-teal-600" />
                <span className="font-medium">{overview.destination}</span>
              </div>
            )}
            
            {overview.duration_days && (
              <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-teal-700" />
                <span>{overview.duration_days} days</span>
              </div>
            )}
            
            {overview.people_count && (
              <div className="flex items-center gap-2">
        <Users className="w-4 h-4 text-teal-700" />
                <span>{overview.people_count} travelers</span>
              </div>
            )}
          </div>
          
          {overview.start_date && overview.end_date && (
            <div className="text-sm text-gray-600 mb-4">
              📅 {overview.start_date} to {overview.end_date}
            </div>
          )}
          
          {overview.summary && (
            <p className="text-gray-700 leading-relaxed">{overview.summary}</p>
          )}
        </CardContent>
      </Card>
  )}

        {/* Daily Itinerary */}
        <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Daily Itinerary</h3>
        
          {days.map((day) => (
          <Card key={day.day_number} className="relative border border-gray-200">
            {/* Timeline number badge */}
            <div className="absolute -left-3 top-4 z-10 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shadow">
              {day.day_number}
            </div>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {day.title || `Day ${day.day_number}`}
                </CardTitle>
                {day.date && (
                  <Badge variant="outline" className="text-xs">
                    {day.date}
                  </Badge>
                )}
              </div>
              {day.description && (
                <p className="text-gray-600 text-sm mt-2">{day.description}</p>
              )}
            </CardHeader>
            
            <CardContent>
              {day.items && day.items.length > 0 ? (
                <div className="space-y-2">
                  {day.items.map((item, itemIndex) => (
                    <ItemCard key={itemIndex} item={item} onImageClick={(src) => { setLightboxSrc(src); setLightboxOpen(true); }} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No activities planned for this day.</p>
              )}
            </CardContent>
          </Card>
        ))}
        </div>
      </div>

      {/* Sticky Map like screenshot */}
      {showEmbeddedMap && (
        <div className="lg:col-span-1">
          <Card className="sticky top-4 h-[600px] overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base">Route Map</CardTitle>
            </CardHeader>
            <CardContent className="h-[520px] p-0">
              <div className="h-full">
                <TripMap points={routePoints} loading={routeLoading} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-5xl bg-transparent border-none shadow-none p-0" showCloseButton>
          {/* Hidden title for a11y (required by Radix) */}
          <DialogTitle className="sr-only">Image preview</DialogTitle>
          {lightboxSrc && (
            <img src={lightboxSrc} alt="Preview" className="w-full h-auto rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
