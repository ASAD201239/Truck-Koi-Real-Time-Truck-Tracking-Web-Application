import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Truck, Calendar, Search, BarChart3, Receipt, Fuel, Users, Milestone, Calculator } from 'lucide-react';
import api from '../api/client';

export default function AyBey() {
    const [summary, setSummary] = useState(null);
    const [trips, setTrips] = useState([]);
    const [trucks, setTrucks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ truck_id: '', date_from: '', date_to: '', search: '' });
    const [editTrip, setEditTrip] = useState(null);
    const [editForm, setEditForm] = useState({ trip_income: 0, fuel_cost: 0, helper_cost: 0, driver_cost: 0, toll_fee: 0 });
    const [saving, setSaving] = useState(false);

    // ── Load data ─────────────────────────────────────────────────────────
    useEffect(() => {
        loadData();
    }, [filters.truck_id, filters.date_from, filters.date_to]);

    const loadData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ action: 'get_all_trips' });
            if (filters.truck_id) params.append('truck_id', filters.truck_id);
            if (filters.date_from) params.append('date_from', filters.date_from);
            if (filters.date_to) params.append('date_to', filters.date_to);

            const [sumRes, tripRes, truckRes] = await Promise.all([
                api.get('/journey_api.php?action=get_finance_summary'),
                api.get(`/journey_api.php?${params}`),
                api.get('/truck_api.php?action=get_all'),
            ]);

            if (sumRes.data.success) setSummary(sumRes.data);
            if (tripRes.data.success) setTrips(tripRes.data.data);
            if (truckRes.data.success) setTrucks(truckRes.data.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    // ── Filter by search text ─────────────────────────────────────────────
    const filteredTrips = trips.filter(t => {
        if (!filters.search) return true;
        const s = filters.search.toLowerCase();
        return (t.truck_name || '').toLowerCase().includes(s) || (t.plate_number || '').toLowerCase().includes(s);
    });

    // ── Edit trip finance ─────────────────────────────────────────────────
    const openEdit = (trip) => {
        setEditTrip(trip);
        setEditForm({
            trip_income: parseFloat(trip.trip_income || trip.rent_amount || 0),
            fuel_cost: parseFloat(trip.fuel_cost || 0),
            helper_cost: parseFloat(trip.helper_bill || 0),
            driver_cost: parseFloat(trip.driver_bill || 0),
            toll_fee: parseFloat(trip.toll_fee || 0),
        });
    };

    const totalExpense = (parseFloat(editForm.fuel_cost) || 0) + (parseFloat(editForm.helper_cost) || 0) + (parseFloat(editForm.driver_cost) || 0) + (parseFloat(editForm.toll_fee) || 0);
    const revenue = (parseFloat(editForm.trip_income) || 0) - totalExpense;

    const saveFinance = async () => {
        if (!editTrip) return;
        setSaving(true);
        try {
            await api.post('/journey_api.php', {
                action: 'update_finance',
                journey_id: editTrip.id,
                ...editForm,
            });
            setEditTrip(null);
            loadData();
        } catch (err) { console.error(err); }
        setSaving(false);
    };

    // ── Format number in Bengali ──────────────────────────────────────────
    const fmt = (n) => {
        const num = parseFloat(n) || 0;
        return num.toLocaleString('bn-BD', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                    <BarChart3 size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-slate-900">আয়-ব্যয়</h2>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Ay-Bey — আর্থিক ড্যাশবোর্ড</p>
                </div>
            </div>

            {/* ── 30-Day Revenue Collector Cards ───────────────────────── */}
            {summary && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryCard icon={Receipt} label="মোট আয়" value={`৳${fmt(summary.total_income)}`} color="bg-blue-600" shadow="shadow-blue-600/20" sub="গত ৩০ দিন" />
                    <SummaryCard icon={Calculator} label="মোট ব্যয়" value={`৳${fmt(summary.total_expense)}`} color="bg-amber-500" shadow="shadow-amber-500/20" sub="গত ৩০ দিন" />
                    <SummaryCard
                        icon={summary.profit_status === 'profit' ? TrendingUp : TrendingDown}
                        label="মুনাফা / ক্ষতি"
                        value={`৳${fmt(Math.abs(summary.total_revenue))}`}
                        color={summary.profit_status === 'profit' ? 'bg-emerald-500' : 'bg-red-500'}
                        shadow={summary.profit_status === 'profit' ? 'shadow-emerald-500/20' : 'shadow-red-500/20'}
                        sub={summary.profit_status === 'profit' ? '✅ লাভ হয়েছে' : '❌ ক্ষতি হয়েছে'}
                        textColor={summary.profit_status === 'profit' ? 'text-emerald-600' : 'text-red-600'}
                    />
                    <SummaryCard icon={Truck} label="মোট ট্রিপ" value={fmt(summary.total_trips)} color="bg-violet-600" shadow="shadow-violet-600/20" sub="গত ৩০ দিন" />
                </div>
            )}

            {/* ── Filters ──────────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="ট্রাক খুঁজুন..."
                            value={filters.search}
                            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={filters.truck_id}
                        onChange={(e) => setFilters(f => ({ ...f, truck_id: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">সব ট্রাক</option>
                        {trucks.map(t => <option key={t.id} value={t.id}>{t.name || t.truck_name}</option>)}
                    </select>
                    <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        <input type="date" value={filters.date_from} onChange={(e) => setFilters(f => ({ ...f, date_from: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        <span className="text-slate-400 text-xs font-bold">—</span>
                        <input type="date" value={filters.date_to} onChange={(e) => setFilters(f => ({ ...f, date_to: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
            </div>

            {/* ── Trip Table ───────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="text-left px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">তারিখ</th>
                                <th className="text-left px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">ট্রাক</th>
                                <th className="text-left px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">অবস্থা</th>
                                <th className="text-right px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">আয়</th>
                                <th className="text-right px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">ব্যয়</th>
                                <th className="text-right px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">মুনাফা</th>
                                <th className="text-center px-5 py-4 font-black text-slate-500 text-xs uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="7" className="text-center py-12 text-slate-400">লোড হচ্ছে...</td></tr>
                            ) : filteredTrips.length === 0 ? (
                                <tr><td colSpan="7" className="text-center py-12 text-slate-400">কোনো ট্রিপ পাওয়া যায়নি</td></tr>
                            ) : filteredTrips.map(trip => {
                                const income = parseFloat(trip.trip_income || trip.rent_amount || 0);
                                const expense = parseFloat(trip.total_expense || 0);
                                const rev = parseFloat(trip.revenue || trip.net_revenue || 0);
                                return (
                                    <tr key={trip.id} className="hover:bg-blue-50/50 transition-colors">
                                        <td className="px-5 py-4 text-slate-600 font-medium">
                                            {trip.completed_at || trip.end_time ? new Date(trip.completed_at || trip.end_time).toLocaleDateString('bn-BD') : '—'}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-bold text-slate-900">{trip.truck_name}</p>
                                            <p className="text-[10px] text-slate-400">{trip.plate_number}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${trip.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${trip.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                {trip.status === 'completed' ? 'সম্পন্ন' : 'চলমান'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-right font-bold text-blue-600">৳{fmt(income)}</td>
                                        <td className="px-5 py-4 text-right font-bold text-amber-600">৳{fmt(expense)}</td>
                                        <td className={`px-5 py-4 text-right font-black ${rev >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {rev >= 0 ? '+' : ''}৳{fmt(rev)}
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            {trip.status === 'completed' && (
                                                <button onClick={() => openEdit(trip)}
                                                    className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                                                    সম্পাদনা
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Edit Finance Modal ───────────────────────────────────── */}
            {editTrip && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditTrip(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 space-y-6" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                                <Calculator size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-900 text-lg">আয়-ব্যয় হিসাব</h3>
                                <p className="text-xs text-slate-500">{editTrip.truck_name} — {editTrip.plate_number}</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <CostInput icon={Receipt} label="ট্রিপ আয়" name="trip_income" value={editForm.trip_income} onChange={v => setEditForm(f => ({ ...f, trip_income: v }))} color="text-blue-500" />
                            <CostInput icon={Fuel} label="জ্বালানি খরচ" name="fuel_cost" value={editForm.fuel_cost} onChange={v => setEditForm(f => ({ ...f, fuel_cost: v }))} color="text-amber-500" />
                            <CostInput icon={Users} label="হেল্পার খরচ" name="helper_cost" value={editForm.helper_cost} onChange={v => setEditForm(f => ({ ...f, helper_cost: v }))} color="text-violet-500" />
                            <CostInput icon={DollarSign} label="ড্রাইভার খরচ" name="driver_cost" value={editForm.driver_cost} onChange={v => setEditForm(f => ({ ...f, driver_cost: v }))} color="text-emerald-500" />
                            <CostInput icon={Milestone} label="টোল ফি" name="toll_fee" value={editForm.toll_fee} onChange={v => setEditForm(f => ({ ...f, toll_fee: v }))} color="text-rose-500" />
                        </div>

                        {/* ── Breakdown Card ──────────────────────────── */}
                        <div className="bg-slate-50 rounded-2xl p-5 space-y-3 border border-slate-200">
                            <div className="flex justify-between text-sm"><span className="text-slate-500">ট্রিপ আয়</span><span className="font-bold text-blue-600">৳{fmt(editForm.trip_income)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-slate-500">জ্বালানি</span><span className="font-medium text-slate-700">৳{fmt(editForm.fuel_cost)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-slate-500">হেল্পার</span><span className="font-medium text-slate-700">৳{fmt(editForm.helper_cost)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-slate-500">ড্রাইভার</span><span className="font-medium text-slate-700">৳{fmt(editForm.driver_cost)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-slate-500">টোল ফি</span><span className="font-medium text-slate-700">৳{fmt(editForm.toll_fee)}</span></div>
                            <hr className="border-slate-300" />
                            <div className="flex justify-between text-sm font-bold"><span className="text-amber-600">মোট ব্যয়</span><span className="text-amber-600">৳{fmt(totalExpense)}</span></div>
                            <div className={`flex justify-between text-lg font-black ${revenue >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                <span>মুনাফা</span><span>{revenue >= 0 ? '+' : ''}৳{fmt(revenue)}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => setEditTrip(null)} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors">বাতিল</button>
                            <button onClick={saveFinance} disabled={saving}
                                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50">
                                {saving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Reusable Components ───────────────────────────────────────────────────────
function SummaryCard({ icon: Icon, label, value, color, shadow, sub, textColor }) {
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
                    <h3 className={`text-2xl font-black leading-none ${textColor || 'text-slate-900'}`}>{value}</h3>
                    {sub && <p className="text-[10px] text-slate-400 font-bold mt-2">{sub}</p>}
                </div>
                <div className={`${color} p-3.5 rounded-2xl text-white shadow-lg ${shadow} group-hover:scale-110 transition-transform`}>
                    <Icon size={22} />
                </div>
            </div>
        </div>
    );
}

function CostInput({ icon: Icon, label, value, onChange, color }) {
    return (
        <div className="flex items-center gap-3">
            <Icon size={18} className={color} />
            <label className="text-sm font-bold text-slate-600 w-32 shrink-0">{label}</label>
            <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">৳</span>
                <input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-right"
                />
            </div>
        </div>
    );
}
