"use client";

import React, { useEffect, useRef } from 'react';
import maplibregl, { LngLatLike, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

export type RoutePoint = {
  name: string;
  lng: number;
  lat: number;
};

export interface TripMapProps {
  points: RoutePoint[];
  loading?: boolean;
}

const GEOAPIFY_KEY = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || 'ca7a3406ddf741af8d6a49d9aa2835f5';

export const TripMap: React.FC<TripMapProps> = ({ points, loading = false }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapReadyRef = useRef(false);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  // Centralized draw logic so we can call on load and on points changes
  const draw = (pts: RoutePoint[]) => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) {
      console.log('TripMap: Map not ready yet', { map: !!map, ready: mapReadyRef.current });
      return;
    }

    console.log('TripMap: Drawing points', pts);

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Remove existing route if present
    const routeSourceId = 'route-line-source';
    const routeLayerId = 'route-line-layer';
    try {
      if (map.getLayer(routeLayerId)) map.removeLayer(routeLayerId);
      if (map.getSource(routeSourceId)) map.removeSource(routeSourceId);
    } catch {}

    if (!pts || pts.length === 0) {
      console.log('TripMap: No points to draw');
      // Show a default view of the world when no points
      map.setCenter([0, 20]);
      map.setZoom(2);
      return;
    }

    console.log('TripMap: Adding', pts.length, 'markers and route');

    // Fit bounds to all points
    const bounds = new maplibregl.LngLatBounds();
    pts.forEach((p) => bounds.extend([p.lng, p.lat]));
    map.fitBounds(bounds, { padding: 48, duration: 600 });

    // Add markers with step numbers
    pts.forEach((p, idx) => {
      const el = document.createElement('div');
      el.style.cssText = [
        'width:24px',
        'height:24px',
        'border-radius:9999px',
        'background:#0d9488',
        'color:white',
        'font-weight:700',
        'font-size:12px',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'box-shadow:0 2px 8px rgba(0,0,0,0.25)'
      ].join(';');
      el.textContent = String(idx + 1);

      const marker = new Marker({ element: el })
        .setLngLat([p.lng, p.lat])
        .setPopup(new maplibregl.Popup({ closeButton: false }).setText(p.name))
        .addTo(map);
      markersRef.current.push(marker);
    });

    /*
    // Draw simple route polyline connecting the points in order
    if (pts.length >= 2) {
      const geojson = {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'LineString' as const,
          coordinates: pts.map((p) => [p.lng, p.lat]),
        },
      };

      map.addSource(routeSourceId, { type: 'geojson', data: geojson });
      map.addLayer({
        id: routeLayerId,
        type: 'line',
        source: routeSourceId,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#0d9488', 'line-width': 3 },
      });
    }
    */
  };

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${GEOAPIFY_KEY}`,
      center: points.length ? ([points[0].lng, points[0].lat] as LngLatLike) : ([0, 20] as LngLatLike),
      zoom: points.length ? 5 : 2,
    });

    console.log('TripMap: Initializing map with', points.length, 'points and API key:', GEOAPIFY_KEY?.substring(0, 8) + '...');

    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

    // Mark map as ready when fully loaded
    map.on('load', () => {
      console.log('TripMap: Map loaded');
      mapReadyRef.current = true;
      // Trigger an initial draw once the style is ready
      draw(points);
    });

    map.on('error', (e) => {
      console.error('TripMap: Map error', e);
    });

    return () => {
      map.remove();
    };
  }, []);

  // Redraw when points change and map is ready
  useEffect(() => {
    if (mapReadyRef.current) draw(points);
  }, [points]);

  return (
    <div className="w-full h-full relative">
      <div ref={mapContainer} className="w-full h-full" />
      {loading && (
        <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
          <div className="text-sm text-gray-600">Loading route...</div>
        </div>
      )}
    </div>
  );
};
