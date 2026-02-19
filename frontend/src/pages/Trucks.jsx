import { useState, useEffect } from 'react';
import { Truck as TruckIcon, Plus, MoreVertical, Search, Filter, Loader2 } from 'lucide-react';
import api from '../api/client';

export default function Trucks() {
    const [trucks, setTrucks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchTrucks = async () => {
            try {
                const res = await api.get('/truck_api.php?action=get_all');
                if (res.data.success) {
                    setTrucks(res.data.data);
                }
            } catch (err) {
                console.error('Failed to fetch trucks', err);
            } finally {
                setLoading(false);
            }
        };
        fetchTrucks();
    }, []);

    const filteredTrucks = trucks.filter(t =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.plate_number.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Truck Fleet</h1>
                    <p className="text-slate-500">Manage and monitor your vehicle assets</p>
                </div>
                <button className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95">
                    <Plus size={20} />
                    <span>Add New Truck</span>
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or plate number..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="flex items-center space-x-2 bg-white border border-slate-200 px-5 py-3 rounded-2xl text-slate-600 font-medium hover:bg-slate-50 transition-all shadow-sm">
                    <Filter size={18} />
                    <span>Filters</span>
                </button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 space-y-4">
                    <Loader2 className="animate-spin text-blue-500" size={40} />
                    <p className="font-medium animate-pulse">Loading your fleet...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTrucks.map((truck) => (
                        <div key={truck.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                        <TruckIcon size={24} />
                                    </div>
                                    <button className="text-slate-400 hover:text-slate-600 p-1">
                                        <MoreVertical size={20} />
                                    </button>
                                </div>

                                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{truck.name}</h3>
                                <p className="text-sm font-medium text-slate-500 mb-4">{truck.plate_number}</p>

                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Driver</p>
                                        <p className="text-sm font-semibold text-slate-700">{truck.driver_name || 'Unassigned'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Status</p>
                                        <div className="flex items-center space-x-1.5 mt-0.5">
                                            <div className={`w-2 h-2 rounded-full ${truck.status === 'running' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                            <span className={`text-sm font-bold ${truck.status === 'running' ? 'text-emerald-600' : 'text-slate-500'}`}>
                                                {truck.status === 'running' ? 'Active' : 'Idle'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 px-6 py-3 flex justify-between items-center group-hover:bg-blue-50 transition-colors">
                                <span className="text-xs font-bold text-slate-500">{truck.location || 'Unknown Location'}</span>
                                <span className="text-xs font-bold text-blue-600">{truck.speed} km/h</span>
                            </div>
                        </div>
                    ))}

                    {filteredTrucks.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                            <TruckIcon className="mx-auto text-slate-300 mb-4" size={48} />
                            <h3 className="text-xl font-bold text-slate-800">No trucks found</h3>
                            <p className="text-slate-500">Try adjusting your search or add a new truck.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
