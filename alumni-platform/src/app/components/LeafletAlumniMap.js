"use client";
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Linkedin, GraduationCap, MapPin } from 'lucide-react';

// Fix for default Leaflet markers in Next.js
const customIcon = new Icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    shadowSize: [41, 41]
});

// Component to handle flying to coordinates
function FlyToLocation({ target }) {
    const map = useMap();
    useEffect(() => {
        if (target) {
            map.flyTo(target.center, target.zoom, {
                duration: 2 // smooth animation
            });
        }
    }, [target, map]);
    return null;
}

export default function LeafletAlumniMap({ alumni, selectedCity, onSelectCity }) {
    const [viewState, setViewState] = useState({ center: [20.5937, 78.9629], zoom: 3 }); // Default World/India mix

    const handleZoomIndia = () => setViewState({ center: [22.3511, 78.6677], zoom: 5 });
    const handleZoomWorld = () => setViewState({ center: [20.0, 0.0], zoom: 2 });

    return (
        <div className="relative h-full w-full min-h-[600px] rounded-2xl overflow-hidden border border-slate-200 shadow-xl">
            {/* Map Controls */}
            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2 bg-white/90 backdrop-blur p-2 rounded-lg shadow-lg border border-slate-200">
                <button
                    onClick={handleZoomIndia}
                    className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 rounded-md transition-colors border border-slate-200"
                >
                    🇮🇳 India View
                </button>
                <button
                    onClick={handleZoomWorld}
                    className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-md transition-colors border border-slate-200"
                >
                    🌍 World View
                </button>
            </div>

            <MapContainer
                center={viewState.center}
                zoom={viewState.zoom}
                className="h-full w-full z-0"
                scrollWheelZoom={true} // Allow zooming
            >
                {/* Light Theme Map Tiles */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />

                <FlyToLocation target={viewState} />

                {alumni.map((location, idx) => (
                    <Marker
                        key={idx}
                        position={[location.lat, location.lng]}
                        icon={customIcon}
                        eventHandlers={{
                            click: () => onSelectCity(location),
                        }}
                    >
                        <Popup className="custom-popup">
                            <div className="min-w-[200px]">
                                <h3 className="font-bold text-slate-900 text-sm mb-1">{location.label || location.city}</h3>
                                <p className="text-emerald-600 text-xs font-bold mb-2">{location.alumni.length} Alumni Here</p>
                                <div className="max-h-[150px] overflow-y-auto space-y-2">
                                    {location.alumni.slice(0, 5).map((alum, i) => (
                                        <div key={i} className="flex items-start gap-2 border-b border-slate-100 pb-2 last:border-0">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex-shrink-0 overflow-hidden">
                                                <img src={alum.image || `https://ui-avatars.com/api/?name=${alum.name}`} alt={alum.name} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-xs text-slate-800">{alum.name}</p>
                                                <p className="text-[10px] text-slate-500">{alum.role} @ {alum.company}</p>
                                                {alum.college && (
                                                    <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                                        <GraduationCap size={8} /> {alum.college} (Batch {alum.batch})
                                                    </p>
                                                )}
                                                {alum.linkedin_url && (
                                                    <a
                                                        href={alum.linkedin_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-[10px] text-blue-600 hover:underline flex items-center gap-1 mt-1 font-medium"
                                                    >
                                                        <Linkedin size={8} /> View Profile
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    {location.alumni.length > 5 && (
                                        <div className="text-center text-[10px] text-slate-400 font-medium">
                                            + {location.alumni.length - 5} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
