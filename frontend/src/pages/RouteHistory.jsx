import { useState, useEffect } from 'react';
import { History, Truck, MapPin, Calendar, Search, Map, Eye, Receipt } from 'lucide-react';
import api from '../api/client';

export default function RouteHistory() {
    const [trips, setTrips] = useState([]);
    const [trucks, setTrucks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ truck_id: '', date_from: '', date_to: '', search: '' });

    useEffect(() => {
        loadData();
        loadTrucks();
    }, []);

    const loadTrucks = async () => {
        try {
            const res = await api.get('/truck_api.php?action=get_all');
            if (res.data.success) setTrucks(res.data.data);
        } catch (err) { console.error(err); }
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.truck_id) params.append('truck_id', filters.truck_id);
            if (filters.date_from) params.append('date_from', filters.date_from);
            if (filters.date_to) params.append('date_to', filters.date_to);

            const res = await api.get(`/journey_api.php?action=get_all_trips&${params.toString()}`);
            if (res.data.success) {
                setTrips(res.data.data);
            }
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    const filteredTrips = trips.filter(t =>
        (t.truck_name || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (t.plate_number || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (t.start_location || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (t.end_location || '').toLowerCase().includes(filters.search.toLowerCase())
    );

    const fmtDate = (d) => {
        if (!d) return '—';
        return new Date(d).toLocaleString('bn-BD', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-600/30">
                    <History size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-slate-900">রুট ইতিহাস</h2>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">সকল ট্রিপ ও যাত্রার বিস্তারিত তথ্য</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="ট্রাক বা রুট খুঁজুন..."
                            value={filters.search}
                            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                    </div>
                    <select
                        value={filters.truck_id}
                        onChange={(e) => {
                            setFilters(f => ({ ...f, truck_id: e.target.value }));
                            setTimeout(loadData, 0);
                        }}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                        <option value="">সব ট্রাক</option>
                        {trucks.map(t => <option key={t.id} value={t.id}>{t.truck_name || t.name}</option>)}
                    </select>

                    <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        <input type="date" value={filters.date_from} onChange={(e) => setFilters(f => ({ ...f, date_from: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500" />
                        <span className="text-slate-400 text-xs font-bold">—</span>
                        <input type="date" value={filters.date_to} onChange={(e) => setFilters(f => ({ ...f, date_to: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500" />
                        <button
                            onClick={loadData}
                            className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors"
                        >
                            ফিল্টার
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 font-black text-slate-500 uppercase tracking-wider">ট্রিপ আইডি ও তারিখ</th>
                                <th className="px-6 py-4 font-black text-slate-500 uppercase tracking-wider">ট্রাক ও ড্রাইভার</th>
                                <th className="px-6 py-4 font-black text-slate-500 uppercase tracking-wider text-center">রুট (যাত্রা → গন্তব্য)</th>
                                <th className="px-6 py-4 font-black text-slate-500 uppercase tracking-wider text-center">অবস্থা</th>
                                <th className="px-6 py-4 font-black text-slate-500 uppercase tracking-wider text-right">মাশুল (আয়)</th>
                                <th className="px-6 py-4 font-black text-slate-500 uppercase tracking-wider text-center">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-12 text-slate-400">লোড হচ্ছে...</td></tr>
                            ) : filteredTrips.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-12 text-slate-400">কোনো ইতিহাস পাওয়া যায়নি</td></tr>
                            ) : filteredTrips.map(trip => (
                                <tr key={trip.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900">#{trip.id}</div>
                                        <div className="text-[10px] text-slate-500 font-medium">{fmtDate(trip.start_time)}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                                                <Truck size={14} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900 leading-tight">{trip.truck_name}</p>
                                                <p className="text-[10px] text-slate-500">{trip.driver_name || 'নাই'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-3">
                                            <div className="text-center">
                                                <p className="font-bold text-slate-700 text-xs">{trip.start_location}</p>
                                                <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">নির্ধারিত যাত্রা</p>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <div className="h-[2px] w-12 bg-slate-200 relative">
                                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-slate-400" />
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <p className="font-bold text-slate-700 text-xs">{trip.end_location || 'চলমান'}</p>
                                                <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">গন্তব্য</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${trip.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${trip.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                            {trip.status === 'completed' ? 'সম্পন্ন' : 'চলমান'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <p className="font-black text-slate-900">৳{(parseFloat(trip.trip_income || trip.rent_amount || 0)).toLocaleString('bn-BD')}</p>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-rose-600 flex items-center gap-2 mx-auto">
                                            <Map size={16} />
                                            <span className="text-xs font-bold">ম্যাপ</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
