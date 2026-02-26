import { useState, useEffect, useRef } from 'react';
import { User, Plus, MoreVertical, Search, Loader2, X, AlertCircle, Phone, CreditCard, Calendar, ArrowRight, ChevronRight, Truck, Edit3, Trash2, Shield, Camera } from 'lucide-react';
import api from '../api/client';

const WAMP_BASE = 'http://localhost';

export default function Drivers() {
    const [drivers, setDrivers] = useState([]);
    const [freeTrucks, setFreeTrucks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editDriver, setEditDriver] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [menuOpen, setMenuOpen] = useState(null);
    const [photoUploading, setPhotoUploading] = useState(false);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [pendingPhoto, setPendingPhoto] = useState(null);
    const photoRef = useRef(null);

    const [formData, setFormData] = useState({
        driver_name: '', phone_number: '', license_number: '', license_expiry: '', truck_id: ''
    });

    const fetchDrivers = async () => {
        try {
            const res = await api.get('/driver_api.php?action=get_all');
            if (res.data.success) setDrivers(res.data.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchFreeTrucks = async () => {
        try {
            const res = await api.get('/truck_api.php?action=get_free');
            if (res.data.success) setFreeTrucks(res.data.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchDrivers(); fetchFreeTrucks(); }, []);

    const resetForm = () => {
        setFormData({ driver_name: '', phone_number: '', license_number: '', license_expiry: '', truck_id: '' });
        setError('');
        setEditDriver(null);
        setPhotoPreview(null);
        setPendingPhoto(null);
    };

    const openAdd = () => { resetForm(); setIsModalOpen(true); };
    const openEdit = (driver) => {
        setEditDriver(driver);
        setFormData({
            driver_name: driver.driver_name || '',
            phone_number: driver.phone_number || '',
            license_number: driver.license_number || '',
            license_expiry: driver.license_expiry || '',
            truck_id: driver.truck_id || '',
        });
        setPhotoPreview(driver.driver_image ? WAMP_BASE + driver.driver_image : null);
        setIsModalOpen(true);
        setMenuOpen(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const payload = editDriver
                ? { action: 'update', id: editDriver.id, ...formData }
                : { action: 'add', ...formData };
            const res = await api.post('/driver_api.php', payload);
            if (res.data.success) {
                const newDriverId = editDriver ? editDriver.id : res.data.id;

                // If there's a pending photo (Add mode), upload it now
                if (!editDriver && pendingPhoto && newDriverId) {
                    const fd = new FormData();
                    fd.append('photo', pendingPhoto);
                    fd.append('type', 'driver');
                    fd.append('id', newDriverId);
                    await api.post('/upload_api.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                }

                await fetchDrivers();
                await fetchFreeTrucks();
                setIsModalOpen(false);
                resetForm();
            } else {
                setError(res.data.message || 'অপারেশন ব্যর্থ হয়েছে');
            }
        } catch (err) { setError('কানেকশন ইরর। আবার চেষ্টা করুন।'); }
        finally { setSubmitting(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('আপনি কি এই ড্রাইভারকে মুছতে চান?')) return;
        try {
            const res = await api.post('/driver_api.php', { action: 'delete', id: id });
            if (res.data.success) { await fetchDrivers(); await fetchFreeTrucks(); }
        } catch (err) { console.error(err); }
        setMenuOpen(null);
    };

    const handlePhotoUpload = async (file) => {
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { setError('ছবির আকার ৫ MB এর বেশি হতে পারবে না'); return; }

        if (!editDriver) {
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
        fd.append('type', 'driver');
        fd.append('id', editDriver.id);
        try {
            const res = await api.post('/upload_api.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res.data.success) {
                setPhotoPreview(WAMP_BASE + res.data.url);
                await fetchDrivers();
            } else { setError(res.data.message); }
        } catch { setError('আপলোড ব্যর্থ হয়েছে'); }
        finally { setPhotoUploading(false); }
    };

    const handleDeletePhoto = async () => {
        if (!editDriver) {
            setPendingPhoto(null);
            setPhotoPreview(null);
            return;
        }
        if (!window.confirm('ড্রাইভারের ছবি মুছতে চান?')) return;
        setPhotoUploading(true);
        const fd = new FormData();
        fd.append('type', 'delete_driver');
        fd.append('id', editDriver.id);
        fd.append('photo', new Blob());
        try {
            const res = await api.post('/upload_api.php', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res.data.success) { setPhotoPreview(null); await fetchDrivers(); }
        } catch { setError('মুছতে সমস্যা হয়েছে'); }
        finally { setPhotoUploading(false); }
    };

    const filteredDrivers = drivers.filter(d =>
        d.driver_name?.toLowerCase().includes(search.toLowerCase()) ||
        d.phone_number?.toLowerCase().includes(search.toLowerCase())
    );

    const isExpiringSoon = (date) => {
        if (!date) return false;
        const diff = new Date(date) - new Date();
        return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
    };
    const isExpired = (date) => date && new Date(date) < new Date();

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom duration-500 pb-10">
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-600/30">
                        <User size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">ড্রাইভার ম্যানেজমেন্ট</h1>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Driver Management</p>
                    </div>
                </div>
                <button onClick={openAdd}
                    className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-3 rounded-xl font-black shadow-lg shadow-rose-600/25 transition-all active:scale-95 group">
                    <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                    <span>নতুন ড্রাইভার</span>
                </button>
            </div>

            {/* ── Search ───────────────────────────────────────────────── */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="text" placeholder="নাম বা ফোন নাম্বার দিয়ে খুঁজুন..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 shadow-sm text-sm font-medium"
                    value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {/* ── Content ──────────────────────────────────────────────── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-3">
                    <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
                    <p className="font-bold animate-pulse text-sm">লোড করা হচ্ছে...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredDrivers.map((driver) => {
                        const expired = isExpired(driver.license_expiry);
                        const expiring = isExpiringSoon(driver.license_expiry);
                        return (
                            <div key={driver.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 group overflow-hidden relative">
                                {/* Driver Photo */}
                                <div className="h-36 bg-slate-50 overflow-hidden relative">
                                    {driver.driver_image ? (
                                        <img src={WAMP_BASE + driver.driver_image} alt={driver.driver_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <User size={48} className="text-slate-200" />
                                        </div>
                                    )}
                                    <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black text-white ${expired ? 'bg-red-500' : expiring ? 'bg-amber-500' : 'bg-emerald-500'}`}>
                                        {expired ? '⚠ মেয়াদোত্তীর্ণ' : expiring ? '⏳ শেষ হচ্ছে' : '✓ সক্রিয়'}
                                    </div>
                                </div>

                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-base font-black text-slate-900 group-hover:text-rose-600 transition-colors">{driver.driver_name}</h3>
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold mt-0.5">
                                                <Phone size={11} className="text-rose-400" />
                                                <span>{driver.phone_number}</span>
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <button onClick={() => setMenuOpen(menuOpen === driver.id ? null : driver.id)}
                                                className="text-slate-300 hover:text-slate-600 p-1.5 hover:bg-slate-50 rounded-lg transition-colors">
                                                <MoreVertical size={18} />
                                            </button>
                                            {menuOpen === driver.id && (
                                                <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-xl z-10 overflow-hidden min-w-[140px]">
                                                    <button onClick={() => openEdit(driver)}
                                                        className="w-full flex items-center gap-2 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                                                        <Edit3 size={14} /> সম্পাদনা
                                                    </button>
                                                    <button onClick={() => handleDelete(driver.id)}
                                                        className="w-full flex items-center gap-2 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors">
                                                        <Trash2 size={14} /> মুছুন
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">ট্রাক</p>
                                            <div className="flex items-center gap-1.5">
                                                <Truck size={12} className={driver.truck_name ? 'text-rose-500' : 'text-slate-300'} />
                                                <p className={`text-xs font-bold ${driver.truck_name ? 'text-slate-700' : 'text-slate-300'}`}>
                                                    {driver.truck_name || 'নেই'}
                                                </p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">লাইসেন্স</p>
                                            <div className="flex items-center gap-1.5">
                                                <Shield size={12} className={expired ? 'text-red-500' : expiring ? 'text-amber-500' : 'text-emerald-500'} />
                                                <span className={`text-xs font-black ${expired ? 'text-red-600' : expiring ? 'text-amber-600' : 'text-emerald-600'}`}>
                                                    {expired ? 'মেয়াদোত্তীর্ণ' : expiring ? 'শেষ হচ্ছে' : 'সক্রিয়'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 px-5 py-3 flex justify-between items-center border-t border-slate-100">
                                    <div className="flex items-center gap-1.5">
                                        <CreditCard className="text-slate-400" size={13} />
                                        <span className="text-[11px] font-bold text-slate-500 truncate max-w-[100px]">{driver.license_number || 'নেই'}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="text-slate-400" size={12} />
                                        <span className={`text-[11px] font-bold ${expired ? 'text-red-500' : 'text-slate-500'}`}>
                                            {driver.license_expiry || 'নেই'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {filteredDrivers.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
                            <User className="text-slate-200 mx-auto mb-4" size={48} />
                            <h3 className="text-xl font-black text-slate-700">কোনো ড্রাইভার পাওয়া যায়নি</h3>
                            <p className="text-slate-400 text-sm mt-1">নতুন ড্রাইভার যোগ করুন বা অন্য নামে খুঁজুন</p>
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
                                <h2 className="text-xl font-black">{editDriver ? 'ড্রাইভার সম্পাদনা' : 'নতুন ড্রাইভার যুক্ত করুন'}</h2>
                                <p className="text-rose-100 text-xs font-bold mt-1">চালকের ব্যক্তিগত ও লাইসেন্স তথ্য প্রদান করুন</p>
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
                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">ড্রাইভারের ছবি</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                                        {photoPreview ? (
                                            <img src={photoPreview} alt="driver" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-300"><User size={28} /></div>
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
                                {/* Row 1: Name + Phone */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <FormField label="পূর্ণ নাম" required>
                                        <input type="text" required placeholder="উদা: সাকিব আল হাসান"
                                            className="form-input" value={formData.driver_name}
                                            onChange={(e) => setFormData({ ...formData, driver_name: e.target.value })} />
                                    </FormField>
                                    <FormField label="ফোন নাম্বার" required>
                                        <input type="tel" required placeholder="০১৭XXXXXXXX"
                                            className="form-input" value={formData.phone_number}
                                            onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })} />
                                    </FormField>
                                </div>

                                {/* Truck Assignment */}
                                <FormField label="ট্রাক নির্ধারণ" hint="ঐচ্ছিক — ফ্রি ট্রাকের তালিকা">
                                    <div className="relative">
                                        <select className="form-input appearance-none pr-10"
                                            value={formData.truck_id}
                                            onChange={(e) => setFormData({ ...formData, truck_id: e.target.value })}>
                                            <option value="">— কোনো ট্রাক নির্বাচন করুন —</option>
                                            {freeTrucks.map(t => <option key={t.id} value={t.id}>{t.name} ({t.plate_number})</option>)}
                                        </select>
                                        <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                                    </div>
                                </FormField>

                                {/* Row 2: License + Expiry */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <FormField label="লাইসেন্স নাম্বার" required>
                                        <input type="text" required placeholder="DL-12345"
                                            className="form-input" value={formData.license_number}
                                            onChange={(e) => setFormData({ ...formData, license_number: e.target.value })} />
                                    </FormField>
                                    <FormField label="লাইসেন্স মেয়াদ" required>
                                        <input type="date" required
                                            className="form-input" value={formData.license_expiry}
                                            onChange={(e) => setFormData({ ...formData, license_expiry: e.target.value })} />
                                    </FormField>
                                </div>

                                <button type="submit" disabled={submitting}
                                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-rose-600/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
                                    {submitting ? <Loader2 className="animate-spin" size={20} /> : (
                                        <>
                                            <span>{editDriver ? 'আপডেট করুন' : 'ড্রাইভার যুক্ত করুন'}</span>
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
