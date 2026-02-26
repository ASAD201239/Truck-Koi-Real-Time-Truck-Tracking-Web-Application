import { useState, useRef } from 'react';
import { User, Lock, Shield, CheckCircle2, Loader2, Save, KeyRound, Phone, Mail, Camera, Trash2 } from 'lucide-react';
import api from '../api/client';
import { saveAuth } from '../App';

const WAMP_BASE = 'http://localhost';

export default function Settings({ user, setUser }) {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || ''
    });
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [loading, setLoading] = useState({ profile: false, security: false, photo: false });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [avatarPreview, setAvatarPreview] = useState(user?.profileImage || null);
    const photoInputRef = useRef(null);

    const showMsg = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    };

    const handlePhotoChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { showMsg('error', 'ছবির আকার ৫ MB এর বেশি হতে পারবে না'); return; }

        setAvatarPreview(URL.createObjectURL(file));
        setLoading(l => ({ ...l, photo: true }));

        const fd = new FormData();
        fd.append('photo', file);
        fd.append('type', 'owner');

        try {
            const res = await api.post('/upload_api.php', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.data.success) {
                const updatedUser = { ...user, profileImage: res.data.url };
                saveAuth(localStorage.getItem('auth_token'), updatedUser);
                if (setUser) setUser(updatedUser);
                setAvatarPreview(WAMP_BASE + res.data.url);
                showMsg('success', 'প্রোফাইল ছবি আপডেট হয়েছে');
            } else {
                showMsg('error', res.data.message || 'আপলোড ব্যর্থ হয়েছে');
            }
        } catch { showMsg('error', 'আপলোড ত্রুটি দেখা দিয়েছে'); }
        finally { setLoading(l => ({ ...l, photo: false })); }
    };

    const handleDeletePhoto = async () => {
        if (!window.confirm('প্রোফাইল ছবি মুছতে চান?')) return;
        setLoading(l => ({ ...l, photo: true }));
        const fd = new FormData();
        fd.append('type', 'delete_owner');
        fd.append('photo', new Blob()); // dummy to trigger the PHP handler
        try {
            const res = await api.post('/upload_api.php', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.data.success) {
                const updatedUser = { ...user, profileImage: null };
                saveAuth(localStorage.getItem('auth_token'), updatedUser);
                if (setUser) setUser(updatedUser);
                setAvatarPreview(null);
                showMsg('success', 'ছবি মুছে ফেলা হয়েছে');
            }
        } catch { showMsg('error', 'মুছতে সমস্যা হয়েছে'); }
        finally { setLoading(l => ({ ...l, photo: false })); }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(l => ({ ...l, profile: true }));
        setMessage({ type: '', text: '' });
        try {
            const res = await api.post('/auth_api.php', {
                action: 'update_profile',
                name: formData.name,
                email: formData.email,
                phone: formData.phone
            });
            if (res.data.success) {
                const updatedUser = { ...(res.data.user), profileImage: user?.profileImage };
                saveAuth(localStorage.getItem('auth_token'), updatedUser);
                if (setUser) setUser(updatedUser);
                showMsg('success', 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে');
            } else {
                showMsg('error', res.data.message || 'আপডেট ব্যর্থ হয়েছে');
            }
        } catch { showMsg('error', 'কানেকশন ইরর। আবার চেষ্টা করুন।'); }
        finally { setLoading(l => ({ ...l, profile: false })); }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) { showMsg('error', 'নতুন পাসওয়ার্ড দুটি মিলছে না'); return; }
        setLoading(l => ({ ...l, security: true }));
        setMessage({ type: '', text: '' });
        try {
            const res = await api.post('/auth_api.php', {
                action: 'update_password',
                current_password: passwords.current,
                new_password: passwords.new
            });
            if (res.data.success) {
                showMsg('success', 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে');
                setPasswords({ current: '', new: '', confirm: '' });
            } else {
                showMsg('error', res.data.message || 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে');
            }
        } catch { showMsg('error', 'কানেকশন ইরর। আবার চেষ্টা করুন।'); }
        finally { setLoading(l => ({ ...l, security: false })); }
    };

    const inputCls = "block w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 transition-all text-sm";
    const labelCls = "block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1";

    return (
        <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-8 animate-fade-in-up font-sans">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">সেটিংস</h1>
                <p className="text-slate-500 font-bold mt-1">আপনার প্রোফাইল এবং নিরাপত্তা সেটিংস পরিচালনা করুন</p>
            </div>

            {message.text && (
                <div className={`p-4 rounded-2xl border flex items-center gap-3 ${message.type === 'success'
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                        : 'bg-rose-50 border-rose-100 text-rose-700'
                    }`}>
                    <div className={`w-2 h-2 rounded-full shrink-0 ${message.type === 'success' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    <p className="text-sm font-black">{message.text}</p>
                </div>
            )}

            {/* ── Profile Photo Card ───────────────────────────────────── */}
            <div className="bg-white border border-slate-200 rounded-[3rem] shadow-xl shadow-slate-200/50 p-8 sm:p-10">
                <h2 className="text-lg font-black text-slate-900 uppercase italic flex items-center gap-3 mb-7">
                    <Camera className="text-rose-600" size={24} />
                    প্রোফাইল ছবি
                </h2>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    {/* Avatar Preview */}
                    <div className="relative shrink-0">
                        <div className="w-32 h-32 rounded-[2rem] overflow-hidden bg-slate-100 border-4 border-white shadow-xl">
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                    <User size={48} />
                                </div>
                            )}
                        </div>
                        {loading.photo && (
                            <div className="absolute inset-0 rounded-[2rem] bg-white/60 flex items-center justify-center">
                                <Loader2 className="animate-spin text-rose-600" size={28} />
                            </div>
                        )}
                    </div>
                    {/* Controls */}
                    <div className="flex flex-col gap-3 flex-1">
                        <p className="text-sm font-bold text-slate-500">JPG, PNG, বা WEBP — সর্বোচ্চ ৫ MB</p>
                        <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handlePhotoChange}
                        />
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => photoInputRef.current?.click()}
                                disabled={loading.photo}
                                className="flex items-center gap-2 bg-rose-600 text-white px-5 py-3 rounded-xl font-black text-sm shadow-lg shadow-rose-600/20 hover:bg-rose-700 transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Camera size={17} />
                                ছবি পরিবর্তন করুন
                            </button>
                            {avatarPreview && (
                                <button
                                    type="button"
                                    onClick={handleDeletePhoto}
                                    disabled={loading.photo}
                                    className="flex items-center gap-2 bg-slate-100 text-slate-600 px-5 py-3 rounded-xl font-black text-sm hover:bg-red-50 hover:text-red-600 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <Trash2 size={17} />
                                    মুছুন
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sidebar summary */}
                <div className="space-y-4">
                    <div className="bg-white border border-slate-200 p-6 rounded-[2rem] shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400"><User size={20} /></div>
                            <div>
                                <h3 className="font-black text-slate-900 uppercase italic text-sm">অ্যাকাউন্ট তথ্য</h3>
                                <p className="text-[10px] text-slate-400 font-bold">আপনার একাউন্টের বর্তমান তথ্য</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {[
                                { label: 'নাম', value: user?.name },
                                { label: 'ফোন', value: user?.phone || 'যোগ করা নেই' },
                                { label: 'ইমেইল', value: user?.email }
                            ].map(({ label, value }) => (
                                <div key={label} className="p-2.5 bg-slate-50 rounded-xl">
                                    <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">{label}</p>
                                    <p className="text-xs text-slate-700 font-bold truncate">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white border border-slate-200 p-6 rounded-[2rem] shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600"><Shield size={20} /></div>
                            <div>
                                <h3 className="font-black text-slate-900 uppercase italic text-sm">নিরাপত্তা</h3>
                                <p className="text-[10px] text-slate-400 font-bold">পাসওয়ার্ড পরিবর্তন করুন</p>
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-500 font-bold leading-relaxed">নিয়মিত পাসওয়ার্ড পরিবর্তন করুন। শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।</p>
                    </div>
                </div>

                {/* Forms */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Profile Form */}
                    <div className="bg-white border border-slate-200 p-8 sm:p-10 rounded-[3rem] shadow-xl shadow-slate-200/50">
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <h2 className="text-lg font-black text-slate-900 uppercase italic flex items-center gap-3">
                                <User className="text-rose-600" size={22} />
                                প্রোফাইল তথ্য আপডেট
                            </h2>
                            <div className="space-y-5">
                                {/* Name */}
                                <div className="space-y-2">
                                    <label className={labelCls}>পূর্ণ নাম</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors"><User size={18} /></div>
                                        <input type="text" required value={formData.name} className={inputCls} placeholder="আপনার নাম দিন" onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                    </div>
                                </div>
                                {/* Phone */}
                                <div className="space-y-2">
                                    <label className={labelCls}>ফোন নম্বর</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors"><Phone size={18} /></div>
                                        <input type="tel" value={formData.phone} className={inputCls} placeholder="আপনার ফোন নম্বর দিন" onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                </div>
                                {/* Email */}
                                <div className="space-y-2">
                                    <label className={labelCls}>ইমেইল ঠিকানা</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors"><Mail size={18} /></div>
                                        <input type="email" value={formData.email} className={inputCls} placeholder="আপনার ইমেইল দিন" onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                            <button type="submit" disabled={loading.profile}
                                className="w-full sm:w-max bg-rose-600 text-white font-black py-4 px-8 rounded-2xl shadow-lg shadow-rose-600/20 hover:bg-rose-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95">
                                {loading.profile ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /><span className="uppercase tracking-widest text-xs">পরিবর্তন সংরক্ষণ করুন</span></>}
                            </button>
                        </form>
                    </div>

                    {/* Password Form */}
                    <div className="bg-white border border-slate-200 p-8 sm:p-10 rounded-[3rem] shadow-xl shadow-slate-200/50">
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <h2 className="text-lg font-black text-slate-900 uppercase italic flex items-center gap-3">
                                <KeyRound className="text-rose-600" size={22} />
                                পাসওয়ার্ড পরিবর্তন
                            </h2>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className={labelCls}>বর্তমান পাসওয়ার্ড</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors"><Lock size={18} /></div>
                                        <input type="password" required value={passwords.current} className={inputCls} placeholder="বর্তমান পাসওয়ার্ড দিন" onChange={e => setPasswords({ ...passwords, current: e.target.value })} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className={labelCls}>নতুন পাসওয়ার্ড</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors"><Shield size={18} /></div>
                                            <input type="password" required value={passwords.new} className={inputCls} placeholder="নতুন পাসওয়ার্ড দিন" onChange={e => setPasswords({ ...passwords, new: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className={labelCls}>নিশ্চিত করুন</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors"><CheckCircle2 size={18} /></div>
                                            <input type="password" required value={passwords.confirm} className={inputCls} placeholder="আবার দিন" onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" disabled={loading.security}
                                className="w-full sm:w-max bg-slate-900 text-white font-black py-4 px-8 rounded-2xl shadow-lg shadow-slate-900/20 hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95">
                                {loading.security ? <Loader2 className="animate-spin" size={20} /> : <><Shield size={20} /><span className="uppercase tracking-widest text-xs">পাসওয়ার্ড পরিবর্তন করুন</span></>}
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.6s both cubic-bezier(0.16,1,0.3,1); }
            `}</style>
        </div>
    );
}
