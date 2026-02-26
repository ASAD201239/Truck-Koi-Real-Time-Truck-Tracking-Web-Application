import { useState, useEffect } from 'react';
import { User, Plus, MoreVertical, Search, Loader2, X, AlertCircle, Phone, CreditCard, Calendar, ArrowRight, ChevronRight, Truck, Edit3, Trash2, Shield } from 'lucide-react';
import api from '../api/client';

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
        setIsModalOpen(true);
        setMenuOpen(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const payload = editDriver
                ? { action: 'update', driver_id: editDriver.id, ...formData }
                : { action: 'add', ...formData };
            const res = await api.post('/driver_api.php', payload);
            if (res.data.success) {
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
            const res = await api.post('/driver_api.php', { action: 'delete', driver_id: id });
            if (res.data.success) { await fetchDrivers(); await fetchFreeTrucks(); }
        } catch (err) { console.error(err); }
        setMenuOpen(null);
    };

    const filteredDrivers = drivers.filter(d =>
        d.driver_name?.toLowerCase().includes(search.toLowerCase()) ||
        d.phone_number?.toLowerCase().includes(search.toLowerCase())
    );

    // Check if license is expiring soon (within 30 days)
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
                    <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <User size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">ড্রাইভার ম্যানেজমেন্ট</h1>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Driver Management</p>
                    </div>
                </div>
                <button onClick={openAdd}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-black shadow-lg shadow-blue-600/25 transition-all active:scale-95 group">
                    <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                    <span>নতুন ড্রাইভার</span>
                </button>
            </div>

            {/* ── Search ───────────────────────────────────────────────── */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="text" placeholder="নাম বা ফোন নাম্বার দিয়ে খুঁজুন..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm text-sm font-medium"
                    value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {/* ── Content ──────────────────────────────────────────────── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-3">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="font-bold animate-pulse text-sm">লোড করা হচ্ছে...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredDrivers.map((driver) => {
                        const expired = isExpired(driver.license_expiry);
                        const expiring = isExpiringSoon(driver.license_expiry);
                        return (
                            <div key={driver.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 group overflow-hidden relative">
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-5">
                                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                            <User size={24} />
                                        </div>
                                        <div className="relative">
                                            <button onClick={() => setMenuOpen(menuOpen === driver.id ? null : driver.id)}
                                                className="text-slate-300 hover:text-slate-600 p-1.5 hover:bg-slate-50 rounded-lg transition-colors">
                                                <MoreVertical size={18} />
                                            </button>
                                            {menuOpen === driver.id && (
                                                <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-xl z-10 overflow-hidden min-w-[140px]">
                                                    <button onClick={() => openEdit(driver)}
                                                        className="w-full flex items-center gap-2 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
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

                                    <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors">{driver.driver_name}</h3>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold mt-1 mb-4">
                                        <Phone size={12} className="text-blue-400" />
                                        <span>{driver.phone_number}</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">ট্রাক</p>
                                            <div className="flex items-center gap-1.5">
                                                <Truck size={12} className={driver.truck_name ? 'text-blue-500' : 'text-slate-300'} />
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

                                <div className="bg-slate-50 px-6 py-3.5 flex justify-between items-center border-t border-slate-100">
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
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="p-7 pb-5 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                            <div>
                                <h2 className="text-xl font-black">{editDriver ? 'ড্রাইভার সম্পাদনা' : 'নতুন ড্রাইভার যুক্ত করুন'}</h2>
                                <p className="text-blue-100 text-xs font-bold mt-1">চালকের ব্যক্তিগত ও লাইসেন্স তথ্য প্রদান করুন</p>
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
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-600/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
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
