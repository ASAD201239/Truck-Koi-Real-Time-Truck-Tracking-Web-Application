import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Mail, Loader2, ArrowRight, User, Phone, CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../api/client';
import { saveAuth } from '../App';

export default function OwnerRegister({ setUser }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('পাসওয়ার্ড দুটি মিলছে না');
            setLoading(false);
            return;
        }

        try {
            const res = await api.post('/auth_api.php', {
                action: 'register',
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role: 'owner'
            });

            if (res.data.success) {
                // Auto-login: store token + user
                if (res.data.token) {
                    saveAuth(res.data.token, res.data.user);
                    if (setUser) setUser(res.data.user);
                    navigate('/dashboard');
                } else {
                    navigate('/login/owner');
                }
            } else {
                setError(res.data.message || 'রেজিস্ট্রেশন ব্যর্থ হয়েছে');
            }
        } catch (err) {
            setError('কানেকশন ইরর। আবার চেষ্টা করুন।');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-[120px]" />
                <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:60px_60px]" />
            </div>

            <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10 items-center animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* Left Side: Benefits */}
                <div className="hidden lg:block space-y-8">
                    <button onClick={() => navigate('/')} className="group flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        <span>পেছনে যান</span>
                    </button>

                    <div className="space-y-4">
                        <h2 className="text-5xl font-black text-white tracking-tight leading-tight">
                            আপনার ফ্লিটকে নিয়ে
                            <br />
                            <span className="bg-gradient-to-r from-rose-400 to-rose-600 bg-clip-text text-transparent">পরবর্তী ধাপে চলুন</span>
                        </h2>
                        <p className="text-slate-400 text-lg font-medium">আজই মালিক হিসেবে যোগ দিন এবং আপনার ব্যবসায় পূর্ণ নিয়ন্ত্রণ পান।</p>
                    </div>

                    <div className="space-y-6 pt-6">
                        {[
                            'আনলিমিটেড ট্রাক ও ড্রাইভার ম্যানেজমেন্ট',
                            'লাইভ জিপিএস ও ম্যাপ ট্র্যাকিং',
                            'বিস্তারিত খরচ ও আয়ের রিপোর্ট',
                            '২৪/৭ কাস্টমার সাপোর্ট এবং হেল্প'
                        ].map((benefit, i) => (
                            <div key={i} className="flex items-center gap-4 group">
                                <div className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-all duration-300">
                                    <CheckCircle2 size={18} />
                                </div>
                                <span className="text-slate-200 font-bold">{benefit}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Side: Form */}
                <div className="space-y-6">
                    <div className="lg:hidden text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-xl mb-6">
                            <Shield size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-white tracking-tight">মালিক রেজিস্ট্রেশন</h1>
                    </div>

                    <div className="bg-slate-900/60 backdrop-blur-2xl border border-slate-800 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl">
                        <form className="space-y-5" onSubmit={handleRegister}>
                            {error && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-black flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">পূর্ণ নাম</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                        <User size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        className="block w-full pl-12 pr-4 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-sm"
                                        placeholder="আপনার নাম দিন"
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ফোন নাম্বার</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                            <Phone size={18} />
                                        </div>
                                        <input
                                            type="tel"
                                            required
                                            className="block w-full pl-12 pr-4 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-sm"
                                            placeholder="০১৭১২৩৪৫৬৭৮"
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">ইমেইল</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                            <Mail size={18} />
                                        </div>
                                        <input
                                            type="email"
                                            required
                                            className="block w-full pl-12 pr-4 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-sm"
                                            placeholder="example@mail.com"
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">পাসওয়ার্ড</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="block w-full pl-12 pr-4 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-sm"
                                            placeholder="পাসওয়ার্ড দিন"
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">নিশ্চিত করুন</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="block w-full pl-12 pr-4 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-sm"
                                            placeholder="পাসওয়ার্ড আবার দিন"
                                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-black py-4.5 px-6 rounded-2xl shadow-xl shadow-rose-500/25 transition-all flex items-center justify-center gap-4 group disabled:opacity-50 mt-4 active:scale-95"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={24} />
                                ) : (
                                    <>
                                        <span>অ্যাকাউন্ট তৈরি করুন</span>
                                        <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 pt-8 border-t border-slate-800/50 text-center">
                            <p className="text-slate-500 text-sm font-bold">
                                আগে থেকেই অ্যাকাউন্ট আছে?{' '}
                                <Link to="/login/owner" className="text-rose-500 font-black hover:text-rose-400 transition-colors border-b-2 border-rose-500/20 pb-0.5">
                                    লগইন করুন
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
