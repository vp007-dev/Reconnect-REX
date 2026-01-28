"use client";
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { MapPin } from 'lucide-react';

// Dynamic import for Leaflet map to avoid SSR issues
const LeafletAlumniMap = dynamic(() => import('./LeafletAlumniMap'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center h-full w-full bg-slate-50">
      <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-2"></div>
      <p className="text-slate-500 text-sm font-serif">Loading interactive map...</p>
    </div>
  )
});

export default function AlumniCareerMap({ profile, forcedFilters = null, externalAlumniData = null }) {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState(null);
  const [filters, setFilters] = useState(forcedFilters || { batch: '', department: '', skill: '' });

  // Use forced filters if provided
  useEffect(() => {
    if (forcedFilters) {
      setFilters(prev => ({ ...prev, ...forcedFilters }));
    }
  }, [forcedFilters]);

  // Load data (external or internal)
  useEffect(() => {
    if (externalAlumniData) {
      const processed = processAlumniLocations(externalAlumniData);
      setAlumni(processed);
      setLoading(false);
    } else {
      fetchAlumniData();
    }
  }, [externalAlumniData]);

  const fetchAlumniData = async () => {
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiBase}/alumni/list`);
      const data = await res.json();
      const processed = processAlumniLocations(data.alumni || []);
      setAlumni(processed);
    } catch (e) {
      console.error('Failed to fetch alumni:', e);
      setAlumni(generateMockAlumniLocations());
    } finally {
      setLoading(false);
    }
  };

  const processAlumniLocations = (alumniData) => {
    const cityMap = {};
    alumniData.forEach(a => {
      const location = a.location || a.city || 'India';
      const coords = getCityCoordinates(location);

      if (!cityMap[location]) {
        cityMap[location] = {
          city: location,
          ...coords,
          alumni: []
        };
      }
      cityMap[location].alumni.push({
        name: a.name || a.full_name,
        company: a.current_company || a.company || 'Unknown',
        role: a.role || 'Alumni',
        batch: a.batch || a.graduation_year,
        department: a.department,
        skills: a.skills || [],
        college: a.college, // Ensure these pass through
        linkedin_url: a.linkedin_url,
        image: a.image
      });
    });
    return Object.values(cityMap);
  };

  const getCityCoordinates = (city) => {
    const coords = {
      'India': { lat: 20.5937, lng: 78.9629, label: 'India' },
      'USA': { lat: 37.0902, lng: -95.7129, label: 'United States' },
      'UK': { lat: 55.3781, lng: -3.4360, label: 'United Kingdom' },
      'Singapore': { lat: 1.3521, lng: 103.8198, label: 'Singapore' },
      'Canada': { lat: 56.1304, lng: -106.3468, label: 'Canada' },
      'Germany': { lat: 51.1657, lng: 10.4515, label: 'Germany' },
      'Australia': { lat: -25.2744, lng: 133.7751, label: 'Australia' },
      'Japan': { lat: 36.2048, lng: 138.2529, label: 'Japan' },
      'Dubai': { lat: 25.2048, lng: 55.2708, label: 'Dubai' },
      'Netherlands': { lat: 52.1326, lng: 5.2913, label: 'Netherlands' },
      // Expanded list for better demo
      'San Francisco, USA': { lat: 37.7749, lng: -122.4194, label: 'San Francisco' },
      'New York, USA': { lat: 40.7128, lng: -74.0060, label: 'New York' },
      'London, UK': { lat: 51.5074, lng: -0.1278, label: 'London' },
      'Bangalore, India': { lat: 12.9716, lng: 77.5946, label: 'Bangalore' },
      'Berlin, Germany': { lat: 52.5200, lng: 13.4050, label: 'Berlin' },
      'Sydney, Australia': { lat: -33.8688, lng: 151.2093, label: 'Sydney' },
      'Tokyo, Japan': { lat: 35.6762, lng: 139.6503, label: 'Tokyo' },
      'Dubai, UAE': { lat: 25.2048, lng: 55.2708, label: 'Dubai' },
    };
    return coords[city] || coords['India'];
  };

  const generateMockAlumniLocations = () => {
    // Basic fallback mock data
    return [
      { city: 'India', lat: 20.5937, lng: 78.9629, label: 'India', alumni: [] }
    ];
  };

  const filteredAlumni = alumni.filter(loc => {
    if (filters.batch && !loc.alumni.some(a => String(a.batch).includes(filters.batch))) return false;
    if (filters.department && !loc.alumni.some(a => a.department?.toLowerCase().includes(filters.department.toLowerCase()))) return false;
    if (filters.skill && !loc.alumni.some(a => a.skills?.some(s => s.toLowerCase().includes(filters.skill.toLowerCase())))) return false;
    return true;
  });

  return (
    <div className="relative bg-white rounded-2xl border border-slate-200 overflow-hidden min-h-[600px] shadow-xl shadow-slate-200/50 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-white/80 backdrop-blur-md z-20">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="text-emerald-600" /> GLOBAL ALUMNI NETWORK
          </h2>
          <div className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            {filteredAlumni.reduce((sum, loc) => sum + loc.alumni.length, 0)} ALUMNI · {filteredAlumni.length} HUBS
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {['batch', 'department', 'skill'].map((filter) => (
            <input
              key={filter}
              type="text"
              placeholder={`Filter by ${filter}...`}
              value={filters[filter]}
              onChange={(e) => setFilters({ ...filters, [filter]: e.target.value })}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
            />
          ))}
        </div>
      </div>

      {/* Map Content - Dynamic Leaflet Map */}
      <div className="flex-1 relative bg-slate-100">
        <LeafletAlumniMap
          alumni={filteredAlumni}
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
        />
      </div>
    </div>
  );
}
