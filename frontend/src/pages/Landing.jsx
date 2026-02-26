import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Shield, MapPin, BarChart3, Users, Zap, ChevronRight, Star, Phone, ArrowRight, Clock, Fuel, Bell, Mail, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const features = [
    {
        icon: MapPin,
        title: 'লাইভ জিপিএস ট্র্যাকিং',
        desc: 'আপনার ফ্লিটের প্রতিটি ট্রাক রিয়েল-টাইমে নির্ভুল জিপিএস দিয়ে ট্র্যাক করুন।',
        color: 'text-rose-600',
        bg: 'bg-rose-50',
    },
    {
        icon: BarChart3,
        title: 'স্মার্ট বিশ্লেষণ',
        desc: 'বিস্তারিত ট্রিপ রিপোর্ট, জ্বালানি খরচ এবং ড্রাইভারের কর্মক্ষমতা যাচাই করুন।',
        color: 'text-blue-600',
        bg: 'bg-blue-50',
    },
    {
        icon: Shield,
        title: 'নিরাপদ ও নির্ভরযোগ্য',
        desc: '৯৯.৯% আপটাইম গ্যারান্টি সহ এন্টারপ্রাইজ-গ্রেড নিরাপত্তা ব্যবস্থা।',
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
    },
    {
        icon: Users,
        title: 'ড্রাইভার ম্যানেজমেন্ট',
        desc: 'সহজেই ড্রাইভার নিয়োগ করুন, শিফট পরিচালনা করুন এবং পারফরম্যান্স ট্র্যাক করুন।',
        color: 'text-amber-600',
        bg: 'bg-amber-50',
    },
    {
        icon: Fuel,
        title: 'জ্বালানি মনিটরিং',
        desc: 'জ্বালানি খরচ মনিটর করুন এবং খরচ কমাতে রুট অপ্টিমাইজ করুন।',
        color: 'text-rose-600',
        bg: 'bg-rose-50',
    },
    {
        icon: Bell,
        title: 'তাৎক্ষণিক সতর্কতা',
        desc: 'ট্রিপ আপডেট, বিলম্ব এবং নিয়ম লঙ্ঘন সম্পর্কে সাথে সাথে নোটিফিকেশন পান।',
        color: 'text-sky-600',
        bg: 'bg-sky-50',
    },
];

const stats = [
    { value: '৫০০+', label: 'সক্রিয় ট্রাক' },
    { value: '১,২০০+', label: 'নিবন্ধিত ড্রাইভার' },
    { value: '৫০কে+', label: 'সম্পন্ন ট্রিপ' },
    { value: '৯৯.৯%', label: 'সন্তুষ্টি' },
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
        <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden font-sans">
            {/* ── Moving Truck Background Animation ── */}
            <div className="fixed inset-0 pointer-events-none z-0 opacity-5 overflow-hidden">
                <div className="truck-track top-[15%] opacity-50"><Truck size={80} /></div>
                <div className="truck-track top-[45%] opacity-30 animation-delay-2000"><Truck size={120} /></div>
                <div className="truck-track top-[75%] opacity-40 animation-delay-4000"><Truck size={100} /></div>
            </div>

            {/* ── Navbar ── */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-lg py-3' : 'bg-transparent py-5'}`}>
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-600/20">
                            <Truck size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tight leading-none text-slate-900">TRUCK KOI</h1>
                            <p className="text-[10px] text-rose-600 font-bold tracking-[0.3em] leading-none mt-1 uppercase">ট্রাক কই</p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
                        <a href="#features" className="hover:text-rose-600 transition-colors uppercase tracking-widest">বৈশিষ্ট্যসমূহ</a>
                        <a href="#stats" className="hover:text-rose-600 transition-colors uppercase tracking-widest">পরিসংখ্যান</a>
                        <a href="#cta" className="hover:text-rose-600 transition-colors uppercase tracking-widest">শুরু করুন</a>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate('/login/owner')} className="hidden sm:block px-6 py-2.5 text-xs font-black uppercase tracking-widest text-slate-600 hover:text-rose-600 transition-all">
                            লগইন
                        </button>
                        <button onClick={() => navigate('/register/owner')} className="px-6 py-3 text-xs font-black uppercase tracking-widest bg-rose-600 text-white rounded-xl shadow-xl shadow-rose-600/20 hover:bg-rose-700 transition-all hover:scale-105">
                            অ্যাকাউন্ট খুলুন
                        </button>
                    </div>
                </div>
            </nav>

            {/* ── Hero Section ── */}
            <section className="relative min-h-[90vh] flex items-center justify-center pt-28 px-6">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-rose-500/10 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] animate-pulse" />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-600/5 border border-rose-600/10 text-rose-600 text-xs font-black mb-10 animate-fade-in-down">
                        <Zap size={14} />
                        <span>বাংলাদেশের সেরা ফ্লিট ম্যানেজমেন্ট সফটওয়্যার</span>
                    </div>

                    <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95] mb-8 animate-fade-in-up">
                        সহজ হচ্ছে <br />
                        <span className="text-rose-600">পরিবহন ব্যবসা</span>
                    </h1>

                    <p className="text-lg sm:text-2xl text-slate-600 max-w-3xl mx-auto mb-12 font-medium leading-relaxed animate-fade-in-up animation-delay-200">
                        সঠিক জিপিএস ট্র্যাকিং, স্মার্ট আয়-ব্যয় হিসাব এবং নির্ভুল ড্রাইভার ম্যানেজমেন্ট—সবই এখন আপনার হাতের মুঠোয়।
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-5 animate-fade-in-up animation-delay-400">
                        <button
                            onClick={() => navigate('/login/owner')}
                            className="group w-full sm:w-auto px-10 py-5 bg-slate-900 border-2 border-slate-900 text-white font-black text-xl rounded-2xl shadow-2xl hover:bg-rose-600 hover:border-rose-600 transition-all hover:scale-105 flex items-center justify-center gap-4"
                        >
                            <Shield size={24} />
                            <span>মালিক লগইন</span>
                            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform shadow-rose-600/50" />
                        </button>
                        <button
                            onClick={() => navigate('/login/driver')}
                            className="group w-full sm:w-auto px-10 py-5 bg-white border-2 border-slate-200 text-slate-900 font-black text-xl rounded-2xl shadow-xl hover:border-rose-600 hover:text-rose-600 transition-all hover:scale-105 flex items-center justify-center gap-4"
                        >
                            <Truck size={24} />
                            <span>ড্রাইভার লগইন</span>
                        </button>
                    </div>

                    <div className="mt-20 flex items-center justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
                        {/* Placeholder for partner logos */}
                        <div className="font-black text-lg text-slate-400 tracking-tighter uppercase italic">Reliable</div>
                        <div className="font-black text-lg text-slate-400 tracking-tighter uppercase italic">Secure</div>
                        <div className="font-black text-lg text-slate-400 tracking-tighter uppercase italic">Efficient</div>
                    </div>
                </div>
            </section>

            {/* ── Stats Section ── */}
            <section id="stats" className="py-20 bg-white border-y border-slate-200 relative z-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center p-8 rounded-3xl border border-slate-50 hover:border-rose-100 transition-all duration-500 hover:bg-rose-50/30 group">
                                <p className="text-4xl sm:text-6xl font-black text-slate-900 group-hover:text-rose-600 transition-colors tracking-tighter mb-2">{stat.value}</p>
                                <p className="text-slate-500 text-xs font-black uppercase tracking-[0.2em]">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Features Section ── */}
            <section id="features" className="py-32 bg-slate-50 relative z-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-24">
                        <span className="text-rose-600 font-black tracking-widest uppercase text-xs">আমাদের সেবাসমূহ</span>
                        <h2 className="text-4xl sm:text-6xl font-black text-slate-900 mt-4 mb-6 tracking-tight">আপনার ব্যবসাকে স্মার্ট করুন</h2>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">প্রফেশনাল ফ্লিট ম্যানেজমেন্টের জন্য যা যা প্রয়োজন তার সবকিছুই পাবেন আমাদের অ্যাপে।</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map((f, i) => (
                            <div key={i} className="group p-10 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-rose-500/10 hover:-translate-y-3 transition-all duration-500">
                                <div className={`w-16 h-16 ${f.bg} ${f.color} rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                                    <f.icon size={28} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">{f.title}</h3>
                                <p className="text-slate-500 leading-relaxed font-medium">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA Container ── */}
            <section id="cta" className="py-32 px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <div className="relative rounded-[4rem] bg-rose-600 overflow-hidden shadow-2xl shadow-rose-600/30">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_auto,#fff,transparent)]" />
                        <div className="relative p-12 sm:p-24 text-center">
                            <h2 className="text-4xl sm:text-7xl font-black text-white mb-10 tracking-tighter leading-none">
                                আজই শুরু করুন <br /> একদম ফ্রি!
                            </h2>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                <button onClick={() => navigate('/register/owner')} className="w-full sm:w-auto px-12 py-5 bg-white text-rose-600 font-black text-xl rounded-2xl shadow-xl hover:bg-rose-50 transition-all hover:scale-105 flex items-center justify-center gap-3">
                                    <Shield size={24} /> মালিক হিসেবে যোগ দিন
                                </button>
                                <button onClick={() => navigate('/register/driver')} className="w-full sm:w-auto px-12 py-5 bg-rose-900/20 text-white border-2 border-white/20 font-black text-xl rounded-2xl hover:bg-rose-900/30 transition-all hover:scale-105 flex items-center justify-center gap-3 select-none">
                                    <Truck size={24} /> ড্রাইভার হিসেবে যোগ দিন
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Enhanced Footer ── */}
            <footer className="bg-slate-900 pt-24 pb-12 px-6 text-white relative z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
                        {/* Brand Column */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                                    <Truck size={22} />
                                </div>
                                <h1 className="text-2xl font-black tracking-tight leading-none uppercase">TRUCK <span className="text-rose-500">KOI</span></h1>
                            </div>
                            <p className="text-slate-400 text-sm font-medium leading-relaxed">
                                ডিজিটাল পরিবহন ব্যবস্থার পথিকৃৎ। আমরা আপনার ট্রাক ব্যবসাকে আরও আধুনিক ও লাভজনক করার জন্য উন্নত প্রযুক্তি সরবরাহ করি।
                            </p>
                            <div className="flex items-center gap-4">
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-rose-600 transition-all"><Facebook size={18} /></a>
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-rose-600 transition-all"><Twitter size={18} /></a>
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-rose-600 transition-all"><Instagram size={18} /></a>
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-rose-600 transition-all"><Linkedin size={18} /></a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="text-lg font-black mb-8 border-l-4 border-rose-600 pl-4 uppercase tracking-widest">কোম্পানি</h4>
                            <ul className="space-y-4 text-slate-400 font-bold text-sm">
                                <li><a href="#" className="hover:text-rose-500 transition-colors">আমাদের সম্পর্কে</a></li>
                                <li><a href="#" className="hover:text-rose-500 transition-colors">ক্যারিয়ার</a></li>
                                <li><a href="#" className="hover:text-rose-500 transition-colors">ব্লগ</a></li>
                                <li><a href="#" className="hover:text-rose-500 transition-colors">নিউজ এবং প্রেস</a></li>
                            </ul>
                        </div>

                        {/* Services */}
                        <div>
                            <h4 className="text-lg font-black mb-8 border-l-4 border-rose-600 pl-4 uppercase tracking-widest">সেবাসমূহ</h4>
                            <ul className="space-y-4 text-slate-400 font-bold text-sm">
                                <li><a href="#" className="hover:text-rose-500 transition-colors">জিপিএস ট্র্যাকিং</a></li>
                                <li><a href="#" className="hover:text-rose-500 transition-colors">আয়-ব্যয় হিসাব</a></li>
                                <li><a href="#" className="hover:text-rose-500 transition-colors">ড্রাইভার ম্যানেজমেন্ট</a></li>
                                <li><a href="#" className="hover:text-rose-500 transition-colors">এন্টারপ্রাইজ সলিউশন</a></li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div>
                            <h4 className="text-lg font-black mb-8 border-l-4 border-rose-600 pl-4 uppercase tracking-widest">যোগাযোগ</h4>
                            <ul className="space-y-5">
                                <li className="flex items-start gap-4 text-slate-400 group">
                                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-rose-500 group-hover:bg-rose-600 group-hover:text-white transition-all"><Phone size={18} /></div>
                                    <div><p className="text-[10px] uppercase font-black tracking-widest text-slate-500">ফোন করুন</p><p className="font-black text-white">+৮৮০ ১৭০০-০০০০০০</p></div>
                                </li>
                                <li className="flex items-start gap-4 text-slate-400 group">
                                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-rose-500 group-hover:bg-rose-600 group-hover:text-white transition-all"><Mail size={18} /></div>
                                    <div><p className="text-[10px] uppercase font-black tracking-widest text-slate-500">ইমেইল</p><p className="font-black text-white">support@truckkoi.com</p></div>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Bottom Footer */}
                    <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest">© ২০২৬ ট্রাক কই। সর্বস্বত্ব সংরক্ষিত।</p>
                        <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-tighter text-slate-500">
                            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                            <a href="#" className="hover:text-white transition-colors">Cookies Settings</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* ── Custom Global Styles & Animations ── */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&display=swap');
                
                body { font-family: 'Outfit', sans-serif; scroll-behavior: smooth; }

                .truck-track {
                    position: absolute;
                    left: -200px;
                    animation: moveTruck 15s linear infinite;
                    color: rgba(225, 29, 72, 1); /* Rose-600 */
                }

                @keyframes moveTruck {
                    0% { transform: translateX(0) scaleX(1); opacity: 0; }
                    5% { opacity: 1; }
                    95% { opacity: 1; }
                    100% { transform: translateX(calc(100vw + 400px)) scaleX(1); opacity: 0; }
                }

                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }

                .animate-fade-in-up { animation: fadeInUp 1s both cubic-bezier(0.16, 1, 0.3, 1); }
                .animate-fade-in-down { animation: fadeInDown 1s both cubic-bezier(0.16, 1, 0.3, 1); }
                .animation-delay-200 { animation-delay: 0.2s; }
                .animation-delay-400 { animation-delay: 0.4s; }

                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeInDown {
                    from { opacity: 0; transform: translateY(-40px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                ::selection { background: #e11d48; color: white; }
            `}</style>
        </div>
    );
}
