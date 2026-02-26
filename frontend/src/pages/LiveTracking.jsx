import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import { Truck, Clock, MapPin, Activity, Calendar, ChevronDown, Navigation, User } from 'lucide-react';
import api from '../api/client';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Marker.prototype.options.icon = L.icon({ iconUrl: markerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });

const truckIcon = (color) => L.divIcon({
    html: renderToString(<div style={{ background: color, borderRadius: '50%', padding: 8, display: 'inline-flex', border: '3px solid white', boxShadow: '0 4px 14px rgba(0,0,0,0.3)' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18h2" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg></div>),
    className: '', iconSize: [44, 44], iconAnchor: [22, 22],
});

function FlyTo({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 14, { duration: 1.5 }); }, [center, map]);
    return null;
}

export default function LiveTracking() {
    const [trucks, setTrucks] = useState([]);
    const [selectedTruckId, setSelectedTruckId] = useState('');
    const [truckInfo, setTruckInfo] = useState(null);
    const [locationHistory, setLocationHistory] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
    const [loading, setLoading] = useState(true);
    const [mapCenter, setMapCenter] = useState(null);

    // Load all trucks
    useEffect(() => {
        api.get('/truck_api.php?action=get_all').then(res => {
            if (res.data.success) setTrucks(res.data.data);
        }).catch(() => { }).finally(() => setLoading(false));
    }, []);

    // Load truck live info + location history when truck or date changes
    const loadTruckData = useCallback(async () => {
        if (!selectedTruckId) return;
        try {
            const [liveRes, histRes] = await Promise.all([
                api.get(`/journey_api.php?action=get_truck_live&truck_id=${selectedTruckId}`),
                api.get(`/journey_api.php?action=get_location_history&truck_id=${selectedTruckId}&date=${selectedDate}`),
            ]);
            if (liveRes.data.success) {
                setTruckInfo(liveRes.data.data);
                const lat = parseFloat(liveRes.data.data.lat);
                const lng = parseFloat(liveRes.data.data.lng);
                if (lat && lng) setMapCenter([lat, lng]);
            }
            if (histRes.data.success) {
                setLocationHistory(histRes.data.data);
            }
        } catch (err) { console.error(err); }
    }, [selectedTruckId, selectedDate]);

    useEffect(() => { loadTruckData(); }, [loadTruckData]);

    // Auto-refresh every 15 seconds
    useEffect(() => {
        if (!selectedTruckId) return;
        const interval = setInterval(loadTruckData, 15000);
        return () => clearInterval(interval);
    }, [selectedTruckId, loadTruckData]);

    const polylinePositions = locationHistory
        .filter(p => p.lat && p.lng)
        .map(p => [parseFloat(p.lat), parseFloat(p.lng)]);

    const defaultCenter = [23.8103, 90.4125];

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* ── Header Controls ──────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <Navigation size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">লাইভ ট্র্যাকিং</h2>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">রিয়েল-টাইম ট্রাক লোকেশন</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <select
                            value={selectedTruckId}
                            onChange={(e) => setSelectedTruckId(e.target.value)}
                            className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-3 pr-10 text-sm font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[220px]"
                        >
                            <option value="">ট্রাক নির্বাচন করুন</option>
                            {trucks.map(t => (
                                <option key={t.id} value={t.id}>
                                    {t.name || t.truck_name} — {t.plate_number}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* ── Map ──────────────────────────────────────────────── */}
                <div className="lg:col-span-3">
                    <div className="h-[500px] rounded-2xl overflow-hidden border border-slate-200 shadow-lg relative z-0">
                        <MapContainer center={mapCenter || defaultCenter} zoom={7} style={{ height: '100%', width: '100%' }}>
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {mapCenter && <FlyTo center={mapCenter} />}

                            {/* All trucks (small markers) when none selected */}
                            {!selectedTruckId && trucks.map(t => (
                                <Marker key={t.id} position={[parseFloat(t.lat) || 23.81, parseFloat(t.lng) || 90.41]}
                                    icon={truckIcon(t.status === 'running' ? '#10b981' : '#64748b')}>
                                    <Popup><strong>{t.name}</strong><br />{t.plate_number}<br />{t.status === 'running' ? '🟢 চলমান' : '⚪ স্থির'}</Popup>
                                </Marker>
                            ))}

                            {/* Selected truck marker */}
                            {truckInfo && (
                                <Marker position={[parseFloat(truckInfo.lat) || 23.81, parseFloat(truckInfo.lng) || 90.41]}
                                    icon={truckIcon(truckInfo.status === 'running' ? '#2563eb' : '#64748b')}>
                                    <Popup>
                                        <div className="min-w-[180px]">
                                            <h4 className="font-bold text-slate-900 border-b pb-1 mb-2">{truckInfo.name}</h4>
                                            <p className="text-xs"><strong>ড্রাইভার:</strong> {truckInfo.driver_name || 'N/A'}</p>
                                            <p className="text-xs"><strong>অবস্থা:</strong> {truckInfo.status === 'running' ? '🟢 চলমান' : '⚪ স্থির'}</p>
                                            <p className="text-xs"><strong>গতি:</strong> {truckInfo.speed || 0} কি.মি./ঘণ্টা</p>
                                        </div>
                                    </Popup>
                                </Marker>
                            )}

                            {/* Route polyline */}
                            {polylinePositions.length > 1 && (
                                <Polyline positions={polylinePositions} pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.8, dashArray: '10 6' }} />
                            )}
                        </MapContainer>
                    </div>
                </div>

                {/* ── Info Panel ───────────────────────────────────────── */}
                <div className="space-y-4">
                    {/* Truck Info Card */}
                    {truckInfo ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${truckInfo.status === 'running' ? 'bg-emerald-500' : 'bg-slate-400'}`}>
                                    <Truck size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-900 text-sm">{truckInfo.name}</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{truckInfo.plate_number}</p>
                                </div>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <User size={14} className="text-blue-500" />
                                    <span className="font-bold">{truckInfo.driver_name || 'কোনো ড্রাইভার নেই'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-600">
                                    <Activity size={14} className={truckInfo.status === 'running' ? 'text-emerald-500' : 'text-slate-400'} />
                                    <span className={`font-black text-xs uppercase tracking-wider ${truckInfo.status === 'running' ? 'text-emerald-600' : 'text-slate-500'}`}>
                                        {truckInfo.status === 'running' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-600">
                                    <MapPin size={14} className="text-rose-500" />
                                    <span className="text-xs">{truckInfo.location || 'অজানা'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-600">
                                    <Clock size={14} className="text-amber-500" />
                                    <span className="text-xs font-medium">{truckInfo.last_updated ? new Date(truckInfo.last_updated).toLocaleString('bn-BD') : '—'}</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                            <Truck size={40} className="mx-auto text-slate-300 mb-3" />
                            <p className="text-sm text-slate-500 font-bold">ট্রাক নির্বাচন করুন</p>
                            <p className="text-xs text-slate-400 mt-1">ম্যাপে ট্র্যাক দেখতে উপরের ড্রপডাউন থেকে একটি ট্রাক বেছে নিন</p>
                        </div>
                    )}

                    {/* Location History Timeline */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                            <h4 className="font-black text-slate-800 text-sm flex items-center gap-2">
                                <Calendar size={14} className="text-blue-500" /> লোকেশন ইতিহাস
                            </h4>
                            <span className="text-[10px] bg-blue-50 text-blue-600 font-black px-2 py-1 rounded-full">{locationHistory.length} পয়েন্ট</span>
                        </div>
                        <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-50">
                            {locationHistory.length > 0 ? (
                                locationHistory.filter((_, i) => i % Math.max(1, Math.floor(locationHistory.length / 20)) === 0).map((point, i) => (
                                    <div key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-blue-50/50 transition-colors">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0 shadow-sm shadow-blue-500/50" />
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-slate-700 truncate">{point.location_name || `${parseFloat(point.lat).toFixed(4)}, ${parseFloat(point.lng).toFixed(4)}`}</p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">
                                                {new Date(point.created_at).toLocaleTimeString('bn-BD')}
                                                {point.speed > 0 && <span className="ml-2 text-rose-500 font-bold">{point.speed} কি.মি./ঘণ্টা</span>}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-6 text-center text-slate-400 text-xs">
                                    {selectedTruckId ? 'এই তারিখে কোনো লোকেশন ডেটা নেই' : 'ট্রাক নির্বাচন করুন'}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
