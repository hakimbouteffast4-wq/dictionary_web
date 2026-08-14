'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapProps {
  lat?: number;
  lng?: number;
  label?: string;
}

export default function MapComponent({ lat = 33.5333, lng = -5.1056, label = 'الأطلس المتوسط' }: MapProps) {
  return (
    <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-200 shadow-inner mt-4 z-0">
      <MapContainer 
        center={[lat, lng]} 
        zoom={9} 
        scrollWheelZoom={false} 
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lng]} icon={customIcon}>
          <Popup>
            <span className="font-bold text-slate-800">{label}</span>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}