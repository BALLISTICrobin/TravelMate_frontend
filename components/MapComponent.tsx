"use client";
import { MapContainer, TileLayer, Popup, CircleMarker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useMemo } from 'react';

// --- This block is essential for fixing the default icon issue with Next.js ---
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// --- Interface for the component's props ---
interface MapProps {
    locations: {
        position: [number, number];
        popupText: string;
        disasterType: string;
        disasterSubtype: string;
    }[];
}

// --- Color mapping for the popup badges ---
const DISASTER_POPUP_COLORS: { [key: string]: string } = {
    Flood: 'bg-blue-500',
    Storm: 'bg-violet-500',
    Landslide: 'bg-yellow-700',
    Wildfire: 'bg-red-500',
    Default: 'bg-gray-500',
};

const MapComponent = ({ locations }: MapProps) => {
    // Recalculate the map's center only when the locations change
    const center: [number, number] = useMemo(() => {
        if (locations.length === 0) return [23.8103, 90.4125]; // Default to Dhaka
        const avgLat = locations.reduce((sum, loc) => sum + loc.position[0], 0) / locations.length;
        const avgLng = locations.reduce((sum, loc) => sum + loc.position[1], 0) / locations.length;
        return [avgLat, avgLng];
    }, [locations]);

    return (
        // This wrapper div applies the dark theme CSS filter
        <div className="h-full w-full dark-map-container">
            <MapContainer
                center={center}
                zoom={5}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
            >
                {/* Using a standard, reliable tile provider */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {locations.map((loc, index) => (
                    <CircleMarker
                        key={index}
                        center={loc.position}
                        radius={5}
                        pathOptions={{ color: '#f87171', fillColor: '#ef4444', fillOpacity: 0.8 }}
                    >
                        {/* --- Tooltip for Hover Effect --- */}
                        {/* Appears instantly when the user's mouse is over the marker */}
                        <Tooltip sticky>
                            <div className="font-sans font-semibold text-sm">
                                {loc.disasterSubtype}
                            </div>
                        </Tooltip>

                        {/* --- Popup for Click Effect --- */}
                        {/* Appears when the user clicks the marker */}
                        <Popup>
                            <div className="p-0 -m-2 bg-slate-800 text-white rounded-md shadow-lg">
                                <div className="p-2">
                                    <p className="font-semibold text-sm mb-2">{loc.popupText}</p>
                                    <div className="border-t border-slate-600 pt-1">
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full text-white ${DISASTER_POPUP_COLORS[loc.disasterType] || DISASTER_POPUP_COLORS.Default}`}>
                                            {loc.disasterType}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    );
};

export default MapComponent;

