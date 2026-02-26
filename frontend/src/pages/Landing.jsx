import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Shield, MapPin, BarChart3, Users, Zap, ChevronRight, Star, Phone, ArrowRight, Clock, Fuel, Route, Bell } from 'lucide-react';

const features = [
    {
        icon: MapPin,
        title: 'লাইভ জিপিএস ট্র্যাকিং',
        desc: 'আপনার ফ্লিটের প্রতিটি ট্রাক রিয়েল-টাইমে নির্ভুল জিপিএস দিয়ে ট্র্যাক করুন।',
        gradient: 'from-blue-500 to-cyan-400',
    },
    {
        icon: BarChart3,
        title: 'স্মার্ট বিশ্লেষণ',
        desc: 'বিস্তারিত ট্রিপ রিপোর্ট, জ্বালানি খরচ এবং ড্রাইভারের কর্মক্ষমতা যাচাই করুন।',
        gradient: 'from-violet-500 to-purple-400',
    },
    {
        icon: Shield,
        title: 'নিরাপদ ও নির্ভরযোগ্য',
        desc: '৯৯.৯% আপটাইম গ্যারান্টি সহ এন্টারপ্রাইজ-গ্রেড নিরাপত্তা ব্যবস্থা।',
        gradient: 'from-emerald-500 to-green-400',
    },
    {
        icon: Users,
        title: 'ড্রাইভার ম্যানেজমেন্ট',
        desc: 'সহজেই ড্রাইভার নিয়োগ করুন, শিফট পরিচালনা করুন এবং পারফরম্যান্স ট্র্যাক করুন।',
        gradient: 'from-orange-500 to-amber-400',
    },
    {
        icon: Fuel,
        title: 'জ্বালানি মনিটরিং',
        desc: 'জ্বালানি খরচ মনিটর করুন এবং খরচ কমাতে রুট অপ্টিমাইজ করুন।',
        gradient: 'from-rose-500 to-pink-400',
    },
    {
        icon: Bell,
        title: 'তাৎক্ষণিক সতর্কতা',
        desc: 'ট্রিপ আপডেট, বিলম্ব এবং নিয়ম লঙ্ঘন সম্পর্কে সাথে সাথে নোটিফিকেশন পান।',
        gradient: 'from-sky-500 to-blue-400',
    },
];

const stats = [
    { value: '৫০০+', label: 'সক্রিয় ট্রাক' },
    { value: '১,২০০+', label: 'নিবন্ধিত ড্রাইভার' },
    { value: '৫০কে+', label: 'সম্পন্ন ট্রিপ' },
    { value: '৯৯.৯%', label: 'আপটাইম' },
];

export default function Landing() {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
            {/* ── Navbar ── */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/50 shadow-2xl' : 'bg-transparent'}`}>
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/30">
                            <Truck size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold tracking-tight leading-none">TRUCK KOI</h1>
                            <p className="text-[10px] text-rose-400 font-bold tracking-[0.3em] leading-none mt-1 uppercase">ট্রাক কই</p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-400">
                        <a href="#features" className="hover:text-rose-500 transition-colors uppercase tracking-widest">বৈশিষ্ট্যসমূহ</a>
                        <a href="#stats" className="hover:text-rose-500 transition-colors uppercase tracking-widest">পরিসংখ্যান</a>
                        <a href="#cta" className="hover:text-rose-500 transition-colors uppercase tracking-widest">শুরু করুন</a>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate('/login/owner')} className="hidden sm:block px-6 py-2.5 text-xs font-black uppercase tracking-widest text-slate-300 hover:text-white border border-slate-700 hover:border-rose-500 rounded-xl transition-all">
                            লগইন করুন
                        </button>
                        <button onClick={() => navigate('/register/owner')} className="px-6 py-2.5 text-xs font-black uppercase tracking-widest bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 rounded-xl shadow-lg shadow-rose-500/25 transition-all hover:shadow-rose-500/40 hover:scale-[1.02]">
                            অ্যাকাউন্ট খুলুন
                        </button>
                    </div>
                </div>
            </nav>

            {/* ── Hero Section ── */}
            <section className="relative min-h-screen flex items-center justify-center pt-20 px-6">
                {/* Background effects */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-rose-500/10 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/8 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/5 rounded-full blur-[150px]" />
                    {/* Grid pattern */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
                </div>

                <div className="relative max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold mb-8 animate-[fadeInDown_0.8s_both]">
                        <Zap size={14} />
                        <span>বাংলাদেশের ১ নম্বর ফ্লিট ম্যানেজমেন্ট প্ল্যাটফর্ম</span>
                    </div>

                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.2] mb-6 animate-[fadeInUp_0.8s_both]">
                        <span className="text-white">আপনার ফ্লিট এখন</span>
                        <br />
                        <span className="bg-gradient-to-r from-rose-400 via-rose-500 to-pink-500 bg-clip-text text-transparent">
                            আপনার হাতের মুঠোয়
                        </span>
                    </h1>

                    <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto mb-10 animate-[fadeInUp_0.8s_both_0.2s]">
                        আপনার সম্পূর্ণ ট্রাক ফ্লিট একটি শক্তিশালী ড্যাশবোর্ড থেকে ট্র্যাক, পরিচালনা এবং অপ্টিমাইজ করুন। রিয়েল-টাইম জিপিএস, স্মার্ট অ্যানালিটিক্স এবং নিরবচ্ছিন্ন ড্রাইভার ম্যানেজমেন্ট—সবই এক জায়গায়।
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-[fadeInUp_0.8s_both_0.4s]">
                        <button
                            onClick={() => navigate('/login/owner')}
                            className="group w-full sm:w-auto px-10 py-5 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-white font-black text-lg rounded-2xl shadow-2xl shadow-rose-500/30 hover:shadow-rose-500/50 transition-all hover:scale-[1.03] flex items-center justify-center gap-4 border border-rose-400/20"
                        >
                            <Shield size={24} />
                            <span>মালিক হিসেবে লগইন</span>
                            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
                        </button>
                        <button
                            onClick={() => navigate('/login/driver')}
                            className="group w-full sm:w-auto px-10 py-5 bg-slate-900/50 hover:bg-slate-800/80 border border-slate-700 hover:border-slate-500 text-white font-black text-lg rounded-2xl shadow-xl transition-all hover:scale-[1.03] flex items-center justify-center gap-4 backdrop-blur-md"
                        >
                            <Truck size={24} />
                            <span>ড্রাইভার হিসেবে লগইন</span>
                            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
                        </button>
                    </div>

                    {/* Trust badges */}
                    <div className="flex items-center justify-center gap-8 mt-16 text-slate-500 text-xs font-bold uppercase tracking-widest animate-[fadeInUp_0.8s_both_0.6s]">
                        <div className="flex items-center gap-2">
                            <Shield size={16} className="text-emerald-500" />
                            <span>SSL সুরক্ষিত</span>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                        <div className="flex items-center gap-2">
                            <Clock size={16} className="text-blue-500" />
                            <span>২৪/৭ সাপোর্ট</span>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                        <div className="flex items-center gap-2">
                            <Star size={16} className="text-amber-500" />
                            <span>৪.৯ রেটিং</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Stats Section ── */}
            <section id="stats" className="relative py-24 px-6 border-y border-slate-900/50 bg-slate-950/50">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center p-10 rounded-[2.5rem] bg-slate-900/40 border border-slate-800/50 backdrop-blur-sm hover:border-rose-500/30 transition-all duration-500 hover:-translate-y-2 group shadow-lg">
                                <p className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent group-hover:from-rose-400 group-hover:to-rose-600 transition-all duration-500 tracking-tighter">{stat.value}</p>
                                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mt-3 group-hover:text-slate-200 transition-colors">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Features Section ── */}
            <section id="features" className="relative py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6">
                            <Zap size={14} />
                            <span>সেরা ফ্লিট সলিউশন</span>
                        </div>
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-6">
                            আপনার সাফল্যের জন্য
                            <br />
                            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent italic">প্রয়োজনীয় সব বৈশিষ্ট্য</span>
                        </h2>
                        <p className="text-slate-400 text-lg max-w-3xl mx-auto font-medium">
                            বাংলাদেশের ট্রাক মালিক এবং ড্রাইভারদের কথা মাথায় রেখে বিশেষভাবে তৈরি একটি সম্পূর্ণ প্ল্যাটফর্ম।
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, i) => (
                            <div
                                key={i}
                                className="group p-10 rounded-[2.5rem] bg-slate-900/30 border border-slate-800/50 backdrop-blur-sm hover:border-slate-600 hover:bg-slate-900/50 transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]"
                            >
                                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-8 shadow-xl group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 shadow-black/20`}>
                                    <feature.icon size={30} className="text-white" />
                                </div>
                                <h3 className="text-2xl font-black text-white mb-3 tracking-tight">{feature.title}</h3>
                                <p className="text-slate-400 text-base leading-relaxed font-medium group-hover:text-slate-300 transition-colors">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA Section ── */}
            <section id="cta" className="relative py-32 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="relative rounded-[3.5rem] overflow-hidden group shadow-2xl">
                        {/* Gradient background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-rose-600 via-rose-500 to-pink-600 transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />

                        <div className="relative p-14 sm:p-20 text-center">
                            <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight leading-none">
                                আপনি কি আপনার ফ্লিটকে
                                <br />
                                স্মার্ট করতে তৈরি?
                            </h2>
                            <p className="text-rose-50 text-xl mb-12 max-w-2xl mx-auto font-medium">
                                শত শত ট্রাক মালিক এবং ড্রাইভারের সাথে যোগ দিন যারা ইতিমধ্যে ট্রাক কই ব্যবহার করছেন। আজই রেজিস্ট্রেশন করুন একদম ফ্রি!
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                <button
                                    onClick={() => navigate('/register/owner')}
                                    className="group w-full sm:w-auto px-10 py-5 bg-white text-rose-600 font-black text-xl rounded-2xl shadow-2xl hover:bg-rose-50 transition-all hover:scale-[1.05] flex items-center justify-center gap-4"
                                >
                                    <Shield size={26} />
                                    <span>মালিক হিসেবে যোগ দিন</span>
                                    <ChevronRight size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
                                </button>
                                <button
                                    onClick={() => navigate('/register/driver')}
                                    className="group w-full sm:w-auto px-10 py-5 bg-black/20 hover:bg-black/30 border-2 border-white/20 text-white font-black text-xl rounded-2xl transition-all hover:scale-[1.05] flex items-center justify-center gap-4 backdrop-blur-xl"
                                >
                                    <Truck size={26} />
                                    <span>ড্রাইভার হিসেবে যোগ দিন</span>
                                    <ChevronRight size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="border-t border-slate-900 py-16 px-6 bg-slate-950">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                        <div className="flex flex-col items-center md:items-start gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <Truck size={22} className="text-white" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-black text-white tracking-tight leading-none uppercase">TRUCK KOI</h1>
                                    <p className="text-[10px] text-rose-500 font-black tracking-widest mt-1 uppercase text-center md:text-left">ট্রাক কই</p>
                                </div>
                            </div>
                            <p className="text-slate-500 text-sm font-medium text-center md:text-left max-w-xs">
                                উন্নত প্রযুক্তির মাধ্যমে আপনার পরিবহন ব্যবসাকে আরও সহজ ও লাভজনক করতে আমরা কাজ করছি।
                            </p>
                        </div>

                        <div className="flex flex-wrap justify-center gap-10 text-xs font-black uppercase tracking-widest text-slate-400">
                            <a href="#" className="hover:text-rose-500 transition-colors">গোপনীয়তা নীতি</a>
                            <a href="#" className="hover:text-rose-500 transition-colors">শর্তাবলী</a>
                            <a href="#" className="hover:text-rose-500 transition-colors">হেল্প সেন্টার</a>
                            <a href="#" className="hover:text-rose-500 transition-colors">যোগাযোগ</a>
                        </div>
                    </div>

                    <div className="mt-16 pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-slate-600 text-xs font-bold uppercase tracking-widest leading-none">© ২০২৬ ট্রাক কই। সর্বস্বত্ব সংরক্ষিত।</p>
                        <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-slate-600 hover:text-white hover:bg-rose-500 transition-all cursor-pointer">
                                <Phone size={14} />
                            </div>
                            <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-slate-600 hover:text-white hover:bg-rose-500 transition-all cursor-pointer">
                                <Star size={14} />
                            </div>
                        </div>
                    </div>
                </div>
            </footer>

            {/* ── Custom Animations ── */}
            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeInDown {
                    from { opacity: 0; transform: translateY(-30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
