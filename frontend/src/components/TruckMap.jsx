import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Truck } from 'lucide-react';
import { renderToString } from 'react-dom/server';

// Fix for default marker icons in Leaflet with Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Truck Icon
const createTruckIcon = (color) => L.divIcon({
    html: renderToString(
        <div className={`p-2 rounded-full ${color} text-white shadow-lg border-2 border-white transform -rotate-45`}>
            <Truck size={20} />
        </div>
    ),
    className: 'custom-truck-icon',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
});

export default function TruckMap({ trucks = [], center = [23.8103, 90.4125], zoom = 7 }) {
    return (
        <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
            <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {trucks.map((truck) => (
                    <Marker
                        key={truck.id}
                        position={[truck.lat || 23.8103, truck.lng || 90.4125]}
                        icon={createTruckIcon(truck.status === 'running' ? 'bg-emerald-500' : 'bg-slate-500')}
                    >
                        <Popup>
                            <div className="p-2 min-w-[150px]">
                                <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-1 mb-2">{truck.name}</h4>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500 flex justify-between">
                                        <span>প্লেট:</span>
                                        <span className="font-semibold text-slate-700">{truck.plate_number}</span>
                                    </p>
                                    <p className="text-xs text-slate-500 flex justify-between">
                                        <span>অবস্থা:</span>
                                        <span className={`font-bold ${truck.status === 'running' ? 'text-emerald-600' : 'text-slate-500'}`}>
                                            {truck.status === 'running' ? 'চলমান' : 'স্থির'}
                                        </span>
                                    </p>
                                    <p className="text-xs text-slate-500 flex justify-between">
                                        <span>গতি:</span>
                                        <span className="font-bold text-rose-600">{truck.speed || 0} কি.মি./ঘণ্টা</span>
                                    </p>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
