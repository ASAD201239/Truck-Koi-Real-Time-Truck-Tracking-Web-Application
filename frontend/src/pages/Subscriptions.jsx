import { useState, useEffect } from 'react';
import { ShieldCheck, Clock, CreditCard, ArrowRight, Truck, Info } from 'lucide-react';
import api from '../api/client';
import PaymentMethodGrid from '../components/PaymentMethodGrid';

export default function Subscriptions() {
    const [subscription, setSubscription] = useState(null);
    const [devices, setDevices] = useState([]);
    const [selectedMethod, setSelectedMethod] = useState('bkash');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [subRes, devRes] = await Promise.all([
                    api.get('/device_api.php?action=check_subscription'),
                    api.get('/device_api.php?action=list')
                ]);
                if (subRes.data.success) setSubscription(subRes.data.data);
                if (devRes.data.success) setDevices(devRes.data.data);
            } catch (err) {
                console.error('Failed to fetch subscription data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const calculateDaysLeft = (date) => {
        const diff = new Date(date) - new Date();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    const daysLeft = subscription ? calculateDaysLeft(subscription.expiry_date) : 0;
    const status = daysLeft > 10 ? 'active' : daysLeft > 0 ? 'expiring' : 'expired';

    if (loading) return <div className="p-8 text-center">Loading subscription data...</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header / Hero Section */}
            <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 md:p-12 text-white shadow-2xl">
                <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
                    <div>
                        <div className="inline-flex items-center space-x-2 bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                            <ShieldCheck size={14} />
                            <span>সাবস্ক্রিপশন স্ট্যাটাস</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">আপনার অ্যাকাউন্ট এখন {status === 'active' ? 'সচল' : status === 'expiring' ? 'মেয়াদ শেষ হতে চলেছে' : 'অচল'}</h1>
                        <p className="text-slate-400 text-lg mb-8 max-w-md">আপনার ট্রাকগুলো নিয়মিত ট্র্যাকিং করতে সাবস্ক্রিপশন সময়মতো নবায়ন করুন।</p>

                        <div className="flex flex-wrap gap-4">
                            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                                <p className="text-slate-500 text-xs font-bold uppercase mb-1">মেয়াদ শেষ হবে</p>
                                <div className="flex items-center space-x-2">
                                    <Clock size={16} className="text-rose-500" />
                                    <span className="text-xl font-bold">{subscription ? new Date(subscription.expiry_date).toLocaleDateString('bn-BD') : 'নেই'}</span>
                                </div>
                            </div>
                            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                                <p className="text-slate-500 text-xs font-bold uppercase mb-1">বাকি দিন</p>
                                <div className="flex items-center space-x-2">
                                    <span className={`text-2xl font-black ${status === 'expired' ? 'text-rose-500' : 'text-emerald-400'}`}>{daysLeft < 0 ? 0 : daysLeft} দিন</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="hidden md:flex justify-end">
                        <div className="relative w-64 h-64">
                            <div className="absolute inset-0 bg-rose-500/20 blur-[80px] rounded-full"></div>
                            <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 shadow-2xl flex flex-col justify-center items-center text-center">
                                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-4 ${status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                    <CreditCard size={40} />
                                </div>
                                <p className="font-bold text-2xl text-white">৳ ৫০০০/বছর</p>
                                <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-widest">স্ট্যান্ডার্ড প্ল্যান</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Gateway Selector */}
            <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">পেমেন্ট মেথড নির্বাচন করুন</h2>
                        <p className="text-slate-500 mt-1 text-sm">সরাসরি সাবস্ক্রিপশন ফি জমা দিন</p>
                    </div>
                    <div className="hidden md:block">
                        <div className="flex -space-x-3">
                            <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center"><img src="https://seeklogo.com/images/B/bkash-logo-01E257519E-seeklogo.com.png" className="w-6 h-auto" /></div>
                            <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center"><img src="https://seeklogo.com/images/N/nagad-logo-7A70CC668E-seeklogo.com.png" className="w-6 h-auto" /></div>
                            <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center"><img src="https://seeklogo.com/images/D/dutch-bangla-rocket-logo-B4D1CC458D-seeklogo.com.png" className="w-6 h-auto" /></div>
                        </div>
                    </div>
                </div>

                <PaymentMethodGrid selected={selectedMethod} onSelect={setSelectedMethod} />

                <button className="w-full mt-8 bg-slate-900 text-white rounded-2xl p-4 font-bold text-lg flex items-center justify-center space-x-3 hover:bg-slate-800 transition-all group active:scale-[0.98]">
                    <span>পেমেন্ট করুন (৳ ৫০০০)</span>
                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                </button>
            </section>

            {/* Device Management Section */}
            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 mb-6">সংযুক্ত ডিভাইসের তালিকা</h2>
                    <div className="overflow-hidden rounded-2xl border border-slate-100">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
                                <tr>
                                    <th className="px-6 py-4 text-center">ID</th>
                                    <th className="px-6 py-4">ডিভাইস নম্বর</th>
                                    <th className="px-6 py-4">সংযুক্ত ট্রাক</th>
                                    <th className="px-6 py-4">স্ট্যাটাস</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {devices.length > 0 ? devices.map((dev, idx) => (
                                    <tr key={dev.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-400 text-center">{idx + 1}</td>
                                        <td className="px-6 py-4 font-bold text-slate-800">{dev.device_id}</td>
                                        <td className="px-6 py-4">
                                            {dev.truck_name ? (
                                                <div className="flex items-center space-x-2 text-slate-600">
                                                    <Truck size={14} className="text-rose-500" />
                                                    <span className="font-medium text-sm">{dev.truck_name}</span>
                                                </div>
                                            ) : <span className="text-slate-400 text-sm">সংযুক্ত নেই</span>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${dev.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                                {dev.payment_status === 'paid' ? 'পরিশোধিত' : 'বকেয়া'}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="p-8 text-center text-slate-400 text-sm italic">কোনো ডিভাইস খুঁজে পাওয়া যায়নি</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-rose-500 rounded-3xl p-8 text-white shadow-lg shadow-rose-500/20">
                        <h3 className="text-lg font-bold mb-4">নতুন ডিভাইস যোগ করুন</h3>
                        <p className="text-rose-100 text-sm mb-6 leading-relaxed">আপনার ফ্লিটে নতুন জিপিএস ডিভাইস যুক্ত করতে আইডি প্রদান করুন।</p>
                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder="ডিভাইস আইডি (যেমন: GPS-00X)"
                                className="w-full bg-white/10 border border-white/20 rounded-2xl p-4 text-white placeholder-rose-200 outline-none focus:bg-white/20 transition-all font-medium"
                            />
                            <button className="w-full bg-white text-rose-500 font-bold p-4 rounded-2xl hover:bg-rose-50 transition-colors">ডিভাইস যুক্ত করুন</button>
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-3xl p-8 border-2 border-dashed border-slate-200">
                        <div className="flex items-center space-x-2 text-slate-800 font-bold mb-4">
                            <Info size={18} />
                            <h3>সাহায্য প্রয়োজন?</h3>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed mb-4">আপনার যদি পেমেন্ট বা সাবস্ক্রিপশন সংক্রান্ত কোনো সমস্যা হয়, তবে আমাদের সুপার এডমিনের সাথে যোগাযোগ করুন।</p>
                        <a href="#" className="underline font-bold text-rose-500 text-sm">সাপোর্ট টিকেট খুলুন</a>
                    </div>
                </div>
            </div>
        </div>
    );
}
