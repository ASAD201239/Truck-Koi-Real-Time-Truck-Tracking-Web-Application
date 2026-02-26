import { useState, useEffect } from 'react';
import { Truck as TruckIcon, Plus, MoreVertical, Search, Filter, Loader2, X, AlertCircle, Map as MapIcon, ChevronRight, ArrowRight, MapPin, Gauge, UserCheck, Edit3, Trash2 } from 'lucide-react';
import api from '../api/client';
import TruckMap from '../components/TruckMap';

export default function Trucks() {
    const [trucks, setTrucks] = useState([]);
    const [freeDrivers, setFreeDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editTruck, setEditTruck] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [menuOpen, setMenuOpen] = useState(null);

    const [formData, setFormData] = useState({
        name: '', plate_number: '', driver_id: '', brand: '', device_id: ''
    });

    const fetchTrucks = async () => {
        try {
            const res = await api.get('/truck_api.php?action=get_all');
            if (res.data.success) setTrucks(res.data.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchFreeDrivers = async () => {
        try {
            const res = await api.get('/driver_api.php?action=get_free');
            if (res.data.success) setFreeDrivers(res.data.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchTrucks(); fetchFreeDrivers(); }, []);

    const resetForm = () => {
        setFormData({ name: '', plate_number: '', driver_id: '', brand: '', device_id: '' });
        setError('');
        setEditTruck(null);
    };

    const openAdd = () => { resetForm(); setIsModalOpen(true); };
    const openEdit = (truck) => {
        setEditTruck(truck);
        setFormData({
            name: truck.name || '',
            plate_number: truck.plate_number || '',
            driver_id: truck.driver_id || '',
            brand: truck.brand || '',
            device_id: truck.device_id || '',
        });
        setIsModalOpen(true);
        setMenuOpen(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const payload = editTruck
                ? { action: 'update', truck_id: editTruck.id, ...formData }
                : { action: 'add', ...formData };
            const res = await api.post('/truck_api.php', payload);
            if (res.data.success) {
                await fetchTrucks();
                await fetchFreeDrivers();
                setIsModalOpen(false);
                resetForm();
            } else {
                setError(res.data.message || 'অপারেশন ব্যর্থ হয়েছে');
            }
        } catch (err) { setError('কানেকশন ইরর। আবার চেষ্টা করুন।'); }
        finally { setSubmitting(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('আপনি কি এই ট্রাকটি মুছতে চান?')) return;
        try {
            const res = await api.post('/truck_api.php', { action: 'delete', truck_id: id });
            if (res.data.success) { await fetchTrucks(); await fetchFreeDrivers(); }
        } catch (err) { console.error(err); }
        setMenuOpen(null);
    };

    const filteredTrucks = trucks.filter(t =>
        t.name?.toLowerCase().includes(search.toLowerCase()) ||
        t.plate_number?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom duration-500 pb-10">
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <TruckIcon size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">ট্রাক ফ্লিট</h1>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Fleet Management</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button onClick={() => setViewMode('grid')}
                            className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>
                            তালিকা
                        </button>
                        <button onClick={() => setViewMode('map')}
                            className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${viewMode === 'map' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>
                            ম্যাপ
                        </button>
                    </div>
                    <button onClick={openAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-black shadow-lg shadow-blue-600/25 transition-all active:scale-95 group">
                        <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                        <span>নতুন ট্রাক</span>
                    </button>
                </div>
            </div>

            {/* ── Search ───────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="ট্রাকের নাম বা নাম্বার প্লেট..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm text-sm font-medium"
                        value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            </div>

            {/* ── Content ──────────────────────────────────────────────── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-3">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="font-bold animate-pulse text-sm">লোড করা হচ্ছে...</p>
                </div>
            ) : viewMode === 'map' ? (
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <TruckMap trucks={trucks} zoom={10} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredTrucks.map((truck) => (
                        <div key={truck.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 group overflow-hidden relative">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-5">
                                    <div className={`p-3 rounded-xl text-white shadow-md ${truck.status === 'running' ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                                        <TruckIcon size={22} />
                                    </div>
                                    <div className="relative">
                                        <button onClick={() => setMenuOpen(menuOpen === truck.id ? null : truck.id)}
                                            className="text-slate-300 hover:text-slate-600 p-1.5 hover:bg-slate-50 rounded-lg transition-colors">
                                            <MoreVertical size={18} />
                                        </button>
                                        {menuOpen === truck.id && (
                                            <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-xl z-10 overflow-hidden min-w-[140px]">
                                                <button onClick={() => openEdit(truck)}
                                                    className="w-full flex items-center gap-2 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                                                    <Edit3 size={14} /> সম্পাদনা
                                                </button>
                                                <button onClick={() => handleDelete(truck.id)}
                                                    className="w-full flex items-center gap-2 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors">
                                                    <Trash2 size={14} /> মুছুন
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors">{truck.name}</h3>
                                <p className="text-xs font-bold text-slate-400 tracking-wider mb-4">{truck.plate_number}</p>

                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                                    <div>
                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">ড্রাইভার</p>
                                        <div className="flex items-center gap-1.5">
                                            <UserCheck size={12} className={truck.driver_name ? 'text-blue-500' : 'text-slate-300'} />
                                            <p className={`text-xs font-bold ${truck.driver_name ? 'text-slate-700' : 'text-slate-300'}`}>
                                                {truck.driver_name || 'নেই'}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">অবস্থা</p>
                                        <div className="flex items-center gap-1.5">
                                            <div className={`w-2 h-2 rounded-full ${truck.status === 'running' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                                            <span className={`text-xs font-black ${truck.status === 'running' ? 'text-emerald-600' : 'text-slate-500'}`}>
                                                {truck.status === 'running' ? 'চলমান' : 'স্থির'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 px-6 py-3.5 flex justify-between items-center border-t border-slate-100">
                                <div className="flex items-center gap-1.5">
                                    <MapPin className="text-slate-400" size={13} />
                                    <span className="text-[11px] font-bold text-slate-500 truncate max-w-[150px]">{truck.location || 'অজানা'}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Gauge size={12} className="text-blue-500" />
                                    <span className="text-xs font-black text-blue-600">{truck.speed || 0}</span>
                                    <span className="text-[9px] font-bold text-slate-400">কি.মি./ঘ</span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {filteredTrucks.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
                            <TruckIcon className="text-slate-200 mx-auto mb-4" size={48} />
                            <h3 className="text-xl font-black text-slate-700">কোনো ট্রাক পাওয়া যায়নি</h3>
                            <p className="text-slate-400 text-sm mt-1">নতুন ট্রাক যোগ করুন বা অন্য নামে খুঁজুন</p>
                        </div>
                    )}
                </div>
            )}

            {/* ── Add / Edit Modal ─────────────────────────────────────── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => { setIsModalOpen(false); resetForm(); }}>
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="p-7 pb-5 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                            <div>
                                <h2 className="text-xl font-black">{editTruck ? 'ট্রাক সম্পাদনা' : 'নতুন ট্রাক যুক্ত করুন'}</h2>
                                <p className="text-blue-100 text-xs font-bold mt-1">ট্রাকের তথ্য সঠিকভাবে পূরণ করুন</p>
                            </div>
                            <button onClick={() => { setIsModalOpen(false); resetForm(); }}
                                className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-7 space-y-5">
                            {error && (
                                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-sm">
                                    <AlertCircle size={16} className="shrink-0" />
                                    <p className="font-bold">{error}</p>
                                </div>
                            )}

                            {/* Row 1: Name + Plate */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="ট্রাকের নাম" required>
                                    <input type="text" required placeholder="উদা: হিনো ৫০০"
                                        className="form-input" value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                </FormField>
                                <FormField label="নাম্বার প্লেট" required>
                                    <input type="text" required placeholder="ঢাকা মেট্রো-ট-১২৩৪"
                                        className="form-input" value={formData.plate_number}
                                        onChange={(e) => setFormData({ ...formData, plate_number: e.target.value })} />
                                </FormField>
                            </div>

                            {/* Driver Assignment */}
                            <FormField label="ড্রাইভার নির্ধারণ" hint="ঐচ্ছিক — ফ্রি ড্রাইভারদের তালিকা">
                                <div className="relative">
                                    <select className="form-input appearance-none pr-10"
                                        value={formData.driver_id}
                                        onChange={(e) => setFormData({ ...formData, driver_id: e.target.value })}>
                                        <option value="">— কোনো ড্রাইভার নির্বাচন করুন —</option>
                                        {freeDrivers.map(d => <option key={d.id} value={d.id}>{d.driver_name} ({d.phone_number})</option>)}
                                    </select>
                                    <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                                </div>
                            </FormField>

                            {/* Row 2: Brand + GPS */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="ব্র্যান্ড">
                                    <input type="text" placeholder="টাটা, ভলভো, হিনো..."
                                        className="form-input" value={formData.brand}
                                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })} />
                                </FormField>
                                <FormField label="জিপিএস ডিভাইস">
                                    <input type="text" placeholder="GPS-12345"
                                        className="form-input" value={formData.device_id}
                                        onChange={(e) => setFormData({ ...formData, device_id: e.target.value })} />
                                </FormField>
                            </div>

                            <button type="submit" disabled={submitting}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-600/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
                                {submitting ? <Loader2 className="animate-spin" size={20} /> : (
                                    <>
                                        <span>{editTruck ? 'আপডেট করুন' : 'ট্রাক যুক্ত করুন'}</span>
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .form-input {
                    width: 100%;
                    padding: 0.75rem 1rem;
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.875rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #0f172a;
                    transition: all 0.2s;
                    outline: none;
                }
                .form-input:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
                }
                .form-input::placeholder { color: #cbd5e1; }
            `}</style>
        </div>
    );
}

function FormField({ label, hint, required, children }) {
    return (
        <div className="space-y-1.5">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                {label}
                {required && <span className="text-red-400">*</span>}
            </label>
            {children}
            {hint && <p className="text-[10px] text-blue-400 font-bold ml-0.5">{hint}</p>}
        </div>
    );
}
