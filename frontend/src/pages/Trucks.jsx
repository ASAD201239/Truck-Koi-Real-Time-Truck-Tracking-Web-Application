import { useState, useEffect, useRef } from 'react';
import { Truck as TruckIcon, Plus, MoreVertical, Search, Loader2, X, AlertCircle, Map as MapIcon, ChevronRight, ArrowRight, MapPin, Gauge, UserCheck, Edit3, Trash2, Camera } from 'lucide-react';
import api from '../api/client';
import TruckMap from '../components/TruckMap';

const WAMP_BASE = 'http://localhost';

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
    const [photoUploading, setPhotoUploading] = useState(false);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [pendingPhoto, setPendingPhoto] = useState(null);
    const photoRef = useRef(null);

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
        setPhotoPreview(null);
        setPendingPhoto(null);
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
        setPhotoPreview(truck.truck_image ? WAMP_BASE + truck.truck_image : null);
        setIsModalOpen(true);
        setMenuOpen(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const payload = editTruck
                ? { action: 'update', id: editTruck.id, ...formData }
                : { action: 'add', ...formData };
            const res = await api.post('/truck_api.php', payload);
            if (res.data.success) {
                const newTruckId = editTruck ? editTruck.id : res.data.id;

                // If there's a pending photo (Add mode), upload it now
                if (!editTruck && pendingPhoto && newTruckId) {
                    const fd = new FormData();
                    fd.append('photo', pendingPhoto);
                    fd.append('type', 'truck');
                    fd.append('id', newTruckId);
                    await api.post('/upload_api.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                }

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
            const res = await api.post('/truck_api.php', { action: 'delete', id: id });
            if (res.data.success) { await fetchTrucks(); await fetchFreeDrivers(); }
        } catch (err) { console.error(err); }
        setMenuOpen(null);
    };

    const handlePhotoUpload = async (file) => {
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { setError('ছবির আকার ৫ MB এর বেশি হতে পারবে না'); return; }

        if (!editTruck) {
            // Add mode: Just preview and store
            setPendingPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
            return;
        }

        // Edit mode: Upload immediately
        setPhotoPreview(URL.createObjectURL(file));
        setPhotoUploading(true);
        const fd = new FormData();
        fd.append('photo', file);
        fd.append('type', 'truck');
        fd.append('id', editTruck.id);
        try {
            const res = await api.post('/upload_api.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res.data.success) {
                setPhotoPreview(WAMP_BASE + res.data.url);
                await fetchTrucks();
            } else { setError(res.data.message); }
        } catch { setError('আপলোড ব্যর্থ হয়েছে'); }
        finally { setPhotoUploading(false); }
    };

    const handleDeletePhoto = async () => {
        if (!editTruck) {
            setPendingPhoto(null);
            setPhotoPreview(null);
            return;
        }
        if (!window.confirm('ট্রাকের ছবি মুছতে চান?')) return;
        setPhotoUploading(true);
        const fd = new FormData();
        fd.append('type', 'delete_truck');
        fd.append('id', editTruck.id);
        fd.append('photo', new Blob());
        try {
            const res = await api.post('/upload_api.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res.data.success) { setPhotoPreview(null); await fetchTrucks(); }
        } catch { setError('মুছতে সমস্যা হয়েছে'); }
        finally { setPhotoUploading(false); }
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
                    <div className="w-14 h-14 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-600/30">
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
                            className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${viewMode === 'grid' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>
                            তালিকা
                        </button>
                        <button onClick={() => setViewMode('map')}
                            className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${viewMode === 'map' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>
                            ম্যাপ
                        </button>
                    </div>
                    <button onClick={openAdd}
                        className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-3 rounded-xl font-black shadow-lg shadow-rose-600/25 transition-all active:scale-95 group">
                        <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                        <span>নতুন ট্রাক</span>
                    </button>
                </div>
            </div>

            {/* ── Search ───────────────────────────────────────────────── */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="text" placeholder="ট্রাকের নাম বা নাম্বার প্লেট..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 shadow-sm text-sm font-medium"
                    value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {/* ── Content ──────────────────────────────────────────────── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-3">
                    <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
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
                            {/* Truck Photo */}
                            <div className="h-36 bg-slate-50 overflow-hidden relative">
                                {truck.truck_image ? (
                                    <img src={WAMP_BASE + truck.truck_image} alt={truck.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <TruckIcon size={48} className="text-slate-200" />
                                    </div>
                                )}
                                <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black text-white ${truck.status === 'running' ? 'bg-emerald-500' : 'bg-slate-400'}`}>
                                    {truck.status === 'running' ? '● চলমান' : '● স্থির'}
                                </div>
                            </div>

                            <div className="p-5">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="text-base font-black text-slate-900 group-hover:text-rose-600 transition-colors">{truck.name}</h3>
                                        <p className="text-xs font-bold text-slate-400 tracking-wider">{truck.plate_number}</p>
                                    </div>
                                    <div className="relative">
                                        <button onClick={() => setMenuOpen(menuOpen === truck.id ? null : truck.id)}
                                            className="text-slate-300 hover:text-slate-600 p-1.5 hover:bg-slate-50 rounded-lg transition-colors">
                                            <MoreVertical size={18} />
                                        </button>
                                        {menuOpen === truck.id && (
                                            <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-xl z-10 overflow-hidden min-w-[140px]">
                                                <button onClick={() => openEdit(truck)}
                                                    className="w-full flex items-center gap-2 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors">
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

                                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                                    <div>
                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">ড্রাইভার</p>
                                        <div className="flex items-center gap-1.5">
                                            <UserCheck size={12} className={truck.driver_name ? 'text-rose-500' : 'text-slate-300'} />
                                            <p className={`text-xs font-bold ${truck.driver_name ? 'text-slate-700' : 'text-slate-300'}`}>
                                                {truck.driver_name || 'নেই'}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">গতি</p>
                                        <div className="flex items-center gap-1">
                                            <Gauge size={12} className="text-rose-500" />
                                            <span className="text-xs font-black text-rose-600">{truck.speed || 0}</span>
                                            <span className="text-[9px] font-bold text-slate-400">কি.মি./ঘ</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 px-5 py-3 flex items-center gap-1.5 border-t border-slate-100">
                                <MapPin className="text-slate-400 shrink-0" size={13} />
                                <span className="text-[11px] font-bold text-slate-500 truncate">{truck.location || 'অজানা'}</span>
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
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="p-7 pb-5 flex justify-between items-center bg-gradient-to-r from-rose-600 to-rose-500 text-white sticky top-0 z-10">
                            <div>
                                <h2 className="text-xl font-black">{editTruck ? 'ট্রাক সম্পাদনা' : 'নতুন ট্রাক যুক্ত করুন'}</h2>
                                <p className="text-rose-100 text-xs font-bold mt-1">ট্রাকের তথ্য সঠিকভাবে পূরণ করুন</p>
                            </div>
                            <button onClick={() => { setIsModalOpen(false); resetForm(); }}
                                className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-7 space-y-5">
                            {error && (
                                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-sm">
                                    <AlertCircle size={16} className="shrink-0" />
                                    <p className="font-bold">{error}</p>
                                </div>
                            )}

                            {/* Photo Upload */}
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">ট্রাকের ছবি</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                                        {photoPreview ? (
                                            <img src={photoPreview} alt="truck" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-300"><TruckIcon size={28} /></div>
                                        )}
                                        {photoUploading && (
                                            <div className="absolute inset-0 bg-white/70 flex items-center justify-center"><Loader2 className="animate-spin text-rose-600" size={20} /></div>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <input ref={photoRef} type="file" accept="image/*" className="hidden"
                                            onChange={e => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])} />
                                        <button type="button" onClick={() => photoRef.current?.click()} disabled={photoUploading}
                                            className="flex items-center gap-2 bg-rose-50 text-rose-600 border border-rose-200 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-rose-600 hover:text-white transition-all active:scale-95 disabled:opacity-50">
                                            <Camera size={15} /> ছবি {photoPreview ? 'পরিবর্তন' : 'আপলোড'}
                                        </button>
                                        {photoPreview && (
                                            <button type="button" onClick={handleDeletePhoto} disabled={photoUploading}
                                                className="flex items-center gap-2 bg-slate-50 text-slate-500 border border-slate-200 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all active:scale-95 disabled:opacity-50">
                                                <Trash2 size={15} /> মুছুন
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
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
                                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-rose-600/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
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
                </div>
            )}

            <style>{`
                .form-input {
                    width: 100%; padding: 0.75rem 1rem;
                    background: #f8fafc; border: 1px solid #e2e8f0;
                    border-radius: 0.875rem; font-size: 0.875rem;
                    font-weight: 600; color: #0f172a; transition: all 0.2s; outline: none;
                }
                .form-input:focus { border-color: #e11d48; box-shadow: 0 0 0 3px rgba(225,29,72,0.1); }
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
            {hint && <p className="text-[10px] text-rose-400 font-bold ml-0.5">{hint}</p>}
        </div>
    );
}
