import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Mail, Loader2, ArrowRight, Eye, EyeOff, ArrowLeft, Truck } from 'lucide-react';
import api from '../api/client';
import { saveAuth } from '../App';

export default function OwnerLogin({ setUser }) {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await api.post('/auth_api.php', {
                action: 'login',
                identifier: identifier,
                user_pass: password,
                role: 'owner'
            });

            if (res.data.success) {
                // Store JWT token and user data
                saveAuth(res.data.token, res.data.user);
                // Update React state
                if (setUser) setUser(res.data.user);
                // Role-based redirect
                navigate('/dashboard');
            } else {
                setError(res.data.message || 'ভুল ইউজারনেম বা পাসওয়ার্ড');
            }
        } catch (err) {
            setError('কানেকশন ইরর। সার্ভার ঠিক আছে কিনা নিশ্চিত করুন।');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-rose-500/8 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-violet-500/6 rounded-full blur-[100px]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:60px_60px]" />
            </div>

            <div className="w-full max-w-md space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* Back button */}
                <button onClick={() => navigate('/')} className="group flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>পেছনে যান</span>
                </button>

                {/* Header */}
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-2xl shadow-rose-500/25 mb-8 border border-rose-400/20 rotate-3 hover:rotate-0 transition-transform duration-500">
                        <Shield size={40} />
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight mb-2 italic">মালিক লগইন</h1>
                    <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">অ্যাকাউন্টে প্রবেশ করুন</p>
                </div>

                {/* Form Card */}
                <div className="bg-slate-900/60 backdrop-blur-2xl border border-slate-800 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl -mr-16 -mt-16" />

                    <form className="space-y-6 relative z-10" onSubmit={handleLogin}>
                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-black flex items-center gap-3 animate-in shake duration-300">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                                ফোন / ইমেইল / ইউজারনেম
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                    <Mail size={20} />
                                </div>
                                <input
                                    type="text"
                                    required
                                    autoComplete="off"
                                    className="block w-full pl-14 pr-5 py-4.5 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all"
                                    placeholder="আপনার তথ্য দিন"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">পাসওয়ার্ড</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-600 group-focus-within:text-rose-500 transition-colors">
                                    <Lock size={20} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    autoComplete="new-password"
                                    className="block w-full pl-14 pr-14 py-4.5 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white font-bold placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all"
                                    placeholder="গোপন পাসওয়ার্ড"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-600 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-black py-5 px-6 rounded-[2rem] shadow-xl shadow-rose-500/30 transition-all flex items-center justify-center gap-4 group disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] mt-4"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <span className="text-lg">মালিক হিসেবে লগইন</span>
                                    <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-800/50 space-y-6">
                        <p className="text-slate-500 text-sm font-bold text-center">
                            অ্যাকাউন্ট নেই?{' '}
                            <Link to="/register/owner" className="text-rose-500 font-black hover:text-rose-400 transition-colors border-b-2 border-rose-500/20 pb-1">
                                নতুন অ্যাকাউন্ট খুলুন
                            </Link>
                        </p>

                        <div className="flex items-center gap-4">
                            <div className="flex-1 h-px bg-slate-800" />
                            <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">অথবা</span>
                            <div className="flex-1 h-px bg-slate-800" />
                        </div>

                        <button
                            onClick={() => navigate('/login/driver')}
                            className="w-full flex items-center justify-center gap-3 py-4 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 hover:bg-slate-800/30 rounded-2xl transition-all"
                        >
                            <Truck size={18} />
                            <span>ড্রাইভার হিসেবে লগইন করুন</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
