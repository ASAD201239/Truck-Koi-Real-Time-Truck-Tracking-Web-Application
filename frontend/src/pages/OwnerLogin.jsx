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
                saveAuth(res.data.token, res.data.user);
                if (setUser) setUser(res.data.user);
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
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Background Decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
            </div>

            <div className="w-full max-w-md space-y-8 relative z-10 animate-fade-in-up">
                {/* Back button */}
                <button onClick={() => navigate('/')} className="group flex items-center gap-2 text-slate-400 hover:text-rose-600 transition-all text-xs font-black uppercase tracking-widest">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>পেছনে যান</span>
                </button>

                <div className="bg-white border border-slate-200 p-10 sm:p-12 rounded-[3rem] shadow-2xl shadow-slate-200/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full blur-3xl -mr-16 -mt-16" />

                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-600 text-white shadow-xl shadow-rose-600/20 mb-6 rotate-3">
                            <Shield size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2 uppercase italic">মালিক লগইন</h1>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">আপনার ড্যাশবোর্ডে প্রবেশ করুন</p>
                    </div>

                    <form className="space-y-6 relative z-10" onSubmit={handleLogin}>
                        {error && (
                            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-black flex items-center gap-3 animate-shake">
                                <div className="w-2 h-2 rounded-full bg-red-600 shrink-0 shadow-[0_0_10px_rgba(220,38,38,0.5)]" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                                ইউজারনেম / ইমেইল / ফোন
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="text"
                                    required
                                    autoComplete="off"
                                    className="block w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 transition-all text-sm"
                                    placeholder="আপনার তথ্য দিন"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">পাসওয়ার্ড</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-rose-600 transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    autoComplete="new-password"
                                    className="block w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 transition-all text-sm"
                                    placeholder="গোপন পাসওয়ার্ড"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-rose-600 text-white font-black py-4.5 px-6 rounded-2xl shadow-xl shadow-rose-600/20 hover:bg-rose-700 transition-all flex items-center justify-center gap-4 group disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] mt-4"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <span className="text-base uppercase tracking-widest">লগইন করুন</span>
                                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-100 space-y-6">
                        <p className="text-slate-500 text-xs font-bold text-center">
                            অ্যাকাউন্ট নেই?{' '}
                            <Link to="/register/owner" className="text-rose-600 font-black hover:text-rose-700 transition-colors border-b-2 border-rose-600/10 pb-0.5">
                                নতুন অ্যাকাউন্ট খুলুন
                            </Link>
                        </p>

                        <div className="flex items-center gap-4">
                            <div className="flex-1 h-px bg-slate-100" />
                            <span className="text-[10px] text-slate-300 font-black uppercase tracking-widest">অথবা</span>
                            <div className="flex-1 h-px bg-slate-100" />
                        </div>

                        <button
                            onClick={() => navigate('/login/driver')}
                            className="w-full flex items-center justify-center gap-3 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-600 rounded-2xl transition-all"
                        >
                            <Truck size={16} />
                            <span>ড্রাইভার হিসেবে প্রবেশ করুন</span>
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fadeInUp 0.6s both cubic-bezier(0.16, 1, 0.3, 1); }
                
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-shake { animation: shake 0.3s ease-in-out; }
            `}</style>
        </div>
    );
}
