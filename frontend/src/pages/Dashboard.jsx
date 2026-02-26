import { useState, useEffect } from 'react';
import { Truck, Users, MapPin, Activity, ArrowRight, Plus, Map as MapIcon, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import TruckMap from '../components/TruckMap';

export default function Dashboard() {
    const navigate = useNavigate();
    const [trucks, setTrucks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState([
        { label: 'মোট ট্রাক', value: '0', icon: Truck, color: 'bg-blue-500', shadow: 'shadow-blue-500/20' },
        { label: 'সক্রিয় ড্রাইভার', value: '0', icon: Users, color: 'bg-emerald-500', shadow: 'shadow-emerald-500/20' },
        { label: 'চলমান ট্রিপ', value: '0', icon: MapPin, color: 'bg-orange-500', shadow: 'shadow-orange-500/20' },
        { label: 'দক্ষতা', value: '0%', icon: Activity, color: 'bg-purple-500', shadow: 'shadow-purple-500/20' },
    ]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/truck_api.php?action=get_all');
                if (res.data.success) {
                    const truckData = res.data.data;
                    setTrucks(truckData);

                    // Simple logic for stats based on fetched data
                    const activeTrucks = truckData.filter(t => t.status === 'running').length;
                    setStats([
                        { label: 'মোট ট্রাক', value: truckData.length.toString(), icon: Truck, color: 'bg-blue-600', shadow: 'shadow-blue-600/20' },
                        { label: 'সক্রিয় ড্রাইভার', value: truckData.filter(t => t.driver_id).length.toString(), icon: Users, color: 'bg-emerald-600', shadow: 'shadow-emerald-600/20' },
                        { label: 'চলমান ট্রিপ', value: activeTrucks.toString(), icon: MapPin, color: 'bg-orange-600', shadow: 'shadow-orange-600/20' },
                        { label: 'দক্ষতা', value: '৯৬%', icon: Activity, color: 'bg-rose-600', shadow: 'shadow-rose-600/20' },
                    ]);
                }
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-default">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                <h3 className="text-3xl font-black text-slate-900 leading-none">{stat.value}</h3>
                            </div>
                            <div className={`${stat.color} p-4 rounded-2xl text-white shadow-lg ${stat.shadow} group-hover:scale-110 transition-transform duration-300`}>
                                <stat.icon size={24} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Map Section */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                                <MapIcon size={20} className="text-rose-500" />
                                লাইভ লোকেশন ম্যাপ
                            </h3>
                        </div>
                        <button onClick={() => navigate('/dashboard/trucks')} className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-widest flex items-center gap-1">
                            সবগুলো দেখুন <ArrowRight size={14} />
                        </button>
                    </div>
                    <TruckMap trucks={trucks} />
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight px-2">কুইক অ্যাকশন</h3>
                    <div className="grid grid-cols-1 gap-4">
                        <button
                            onClick={() => navigate('/dashboard/ay-bey')}
                            className="group p-6 bg-gradient-to-br from-rose-50 to-white border border-rose-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-rose-200 transition-all duration-300 text-left relative overflow-hidden"
                        >
                            <div className="relative z-10 flex flex-col gap-3">
                                <div className="w-12 h-12 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-all duration-300">
                                    <Plus size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-900">নতুন ট্রিপ যোগ করুন</p>
                                    <p className="text-xs text-slate-500 mt-1">সরাসরি আয়-ব্যয় ট্রিপ রেকর্ড করুন</p>
                                </div>
                            </div>
                            <div className="absolute -bottom-2 -right-2 text-slate-100 group-hover:text-rose-500/5 transition-colors duration-300 pointer-events-none">
                                <BarChart3 size={120} />
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/dashboard/trucks')}
                            className="group p-6 bg-gradient-to-br from-white to-slate-50 border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-slate-200 transition-all duration-300 text-left relative overflow-hidden"
                        >
                            <div className="relative z-10 flex flex-col gap-3">
                                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                                    <Truck size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-900">নতুন ট্রাক যোগ করুন</p>
                                    <p className="text-xs text-slate-500 mt-1">আপনার ফ্লিটে নতুন গাড়ি যুক্ত করুন</p>
                                </div>
                            </div>
                            <div className="absolute top-4 right-4 text-slate-200 group-hover:text-blue-500/20 transition-colors duration-300">
                                <Plus size={48} />
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/dashboard/drivers')}
                            className="group p-6 bg-gradient-to-br from-white to-slate-50 border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-300 text-left relative overflow-hidden"
                        >
                            <div className="relative z-10 flex flex-col gap-3">
                                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                                    <Users size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-900">ড্রাইভার নিবন্ধন</p>
                                    <p className="text-xs text-slate-500 mt-1">নতুন ড্রাইভার ফর্মে তথ্য দিন</p>
                                </div>
                            </div>
                            <div className="absolute top-4 right-4 text-slate-200 group-hover:text-emerald-500/20 transition-colors duration-300">
                                <Plus size={48} />
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/dashboard/ay-bey')}
                            className="group p-6 bg-gradient-to-br from-white to-slate-50 border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 text-left relative overflow-hidden"
                        >
                            <div className="relative z-10 flex flex-col gap-3">
                                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                                    <BarChart3 size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-900">নতুন ট্রিপ যোগ করুন</p>
                                    <p className="text-xs text-slate-500 mt-1">সরাসরি আয়-ব্যয় ট্রিপ রেকর্ড করুন</p>
                                </div>
                            </div>
                            <div className="absolute top-4 right-4 text-slate-200 group-hover:text-blue-500/20 transition-colors duration-300">
                                <Plus size={48} />
                            </div>
                        </button>
                    </div>

                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden mt-6">
                        <div className="relative z-10">
                            <h4 className="text-white font-black text-lg mb-2">সাহায্য প্রয়োজন?</h4>
                            <p className="text-slate-400 text-xs mb-6">যে কোনো সমস্যায় আমাদের সাপোর্ট টিমে যোগাযোগ করুন</p>
                            <button className="w-full py-3 bg-white text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all duration-300">
                                সাপোর্ট সেন্টারে যান
                            </button>
                        </div>
                        <div className="absolute -bottom-6 -right-6 text-white/5">
                            <Activity size={120} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
