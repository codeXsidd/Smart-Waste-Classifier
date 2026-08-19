import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Loader2, AlertCircle } from 'lucide-react';

// Fix for default Leaflet icon issues in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for user location
const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to recenter map when location changes
function RecenterAutomatically({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

export default function MapLocator({ materialName }) {
  const [location, setLocation] = useState(null);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        fetchRecyclingCenters(latitude, longitude);
      },
      (err) => {
        console.error(err);
        setError('Unable to retrieve your location. Please ensure location permissions are granted.');
        setLoading(false);
      }
    );
  }, []);

  const fetchRecyclingCenters = async (lat, lon) => {
    // We use the Overpass API to query nearby recycling amenities (radius: 10km)
    const query = `
      [out:json];
      (
        node["amenity"="recycling"](around:10000,${lat},${lon});
      );
      out body;
    `;
    
    try {
      const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error("Failed to fetch map data");
      
      const data = await response.json();
      
      const locations = data.elements.map(el => ({
        id: el.id,
        lat: el.lat,
        lon: el.lon,
        name: el.tags.name || "Local Recycling Center",
        type: el.tags.recycling_type || "General Recycling"
      }));

      setCenters(locations);
    } catch (err) {
      console.error(err);
      setError("Failed to load nearby recycling centers. Please try the Google Maps fallback.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-64 bg-gray-100 rounded-lg flex flex-col items-center justify-center text-gray-500 border border-gray-200">
        <Loader2 className="w-8 h-8 animate-spin mb-2" />
        <p>Locating nearby recycling centers...</p>
      </div>
    );
  }

  if (error || !location) {
    return (
      <div className="w-full h-40 bg-red-50 rounded-lg flex flex-col items-center justify-center text-red-600 border border-red-200 p-4 text-center">
        <AlertCircle className="w-8 h-8 mb-2" />
        <p>{error || "Location access required."}</p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col mt-4">
      <div className="flex items-center gap-2 mb-2">
        <MapPin className="text-blue-600" size={18} />
        <h3 className="font-semibold text-gray-800 text-sm">Drop-off centers within 10km</h3>
      </div>
      
      <div className="w-full h-72 rounded-lg overflow-hidden border border-gray-300 shadow-inner">
        <MapContainer center={[location.lat, location.lng]} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterAutomatically lat={location.lat} lng={location.lng} />
          
          {/* User Location */}
          <Marker position={[location.lat, location.lng]} icon={userIcon}>
            <Popup>
              <strong>You are here</strong>
            </Popup>
          </Marker>

          {/* Recycling Centers */}
          {centers.map(center => (
            <Marker key={center.id} position={[center.lat, center.lon]}>
              <Popup>
                <strong>{center.name}</strong><br/>
                Accepts: {center.type.replace(/_/g, ' ')}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      
      {centers.length === 0 && (
        <p className="text-sm text-gray-500 mt-2">
          No registered centers found nearby on OpenStreetMap. You may want to check Google Maps.
        </p>
      )}
    </div>
  );
}
