import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Truck, Calendar, Search, BarChart3, Receipt, Fuel, Users, Milestone, Calculator, Plus } from 'lucide-react';
import api from '../api/client';

export default function AyBey() {
    const [summary, setSummary] = useState(null);
    const [trips, setTrips] = useState([]);
    const [trucks, setTrucks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ truck_id: '', date_from: '', date_to: '', search: '' });

    // ── New States ────────────────────────────────────────────────────────
    const [selectedMonth, setSelectedMonth] = useState(''); // Empty = Last 30 days
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [createForm, setCreateForm] = useState({
        truck_id: '',
        trip_date: new Date().toISOString().split('T')[0],
        start_location: '',
        end_location: '',
        trip_income: 0,
        fuel_cost: 0,
        driver_bill: 0,
        helper_bill: 0,
        toll_fee: 0
    });

    const [editTrip, setEditTrip] = useState(null);
    const [editForm, setEditForm] = useState({ trip_income: 0, fuel_cost: 0, helper_bill: 0, driver_bill: 0, toll_fee: 0 });
    const [saving, setSaving] = useState(false);
    const [creating, setCreating] = useState(false);

    // ── Generate Month Options ────────────────────────────────────────────
    const bnMonths = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    const monthOptions = [];
    const now = new Date();
    for (let i = 0; i < 18; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = `${bnMonths[d.getMonth()]} ${d.getFullYear()}`;
        monthOptions.push({ val, label });
    }

    // ── Load data ─────────────────────────────────────────────────────────
    useEffect(() => {
        loadData();
    }, [filters.truck_id, filters.date_from, filters.date_to, selectedMonth]);

    const loadData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ action: 'get_all_trips' });
            if (filters.truck_id) params.append('truck_id', filters.truck_id);
            if (filters.date_from) params.append('date_from', filters.date_from);
            if (filters.date_to) params.append('date_to', filters.date_to);
            if (selectedMonth) params.append('month', selectedMonth);

            const summaryParams = new URLSearchParams({ action: 'get_finance_summary' });
            if (selectedMonth) summaryParams.append('month', selectedMonth);

            const [sumRes, tripRes, truckRes] = await Promise.all([
                api.get(`/journey_api.php?${summaryParams}`),
                api.get(`/journey_api.php?${params}`),
                api.get('/truck_api.php'),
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

    // ── Create standlone trip ─────────────────────────────────────────────
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            const res = await api.post('/journey_api.php', {
                action: 'create_standalone_trip',
                ...createForm
            });
            if (res.data.success) {
                setIsCreateModalOpen(false);
                setCreateForm({
                    truck_id: '',
                    trip_date: new Date().toISOString().split('T')[0],
                    start_location: '',
                    end_location: '',
                    trip_income: 0,
                    fuel_cost: 0,
                    driver_bill: 0,
                    helper_bill: 0,
                    toll_fee: 0
                });
                loadData();
            } else {
                alert(res.data.message);
            }
        } catch (err) { console.error(err); }
        setCreating(false);
    };

    const calcCreateRevenue = () => {
        const income = parseFloat(createForm.trip_income) || 0;
        const expenses = (parseFloat(createForm.fuel_cost) || 0) +
            (parseFloat(createForm.driver_bill) || 0) +
            (parseFloat(createForm.helper_bill) || 0) +
            (parseFloat(createForm.toll_fee) || 0);
        return income - expenses;
    };

    const deleteTrip = async (id) => {
        if (!confirm('আপনি কি নিশ্চিত যে এই ট্রিপটি মুছে ফেলতে চান?')) return;
        try {
            const res = await api.post('/journey_api.php', { action: 'delete_trip', journey_id: id });
            if (res.data.success) loadData();
        } catch (err) { console.error(err); }
    };

    // ── Format number in Bengali ──────────────────────────────────────────
    const fmt = (n) => {
        const num = parseFloat(n) || 0;
        return num.toLocaleString('bn-BD', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <BarChart3 size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">আয়-ব্যয়</h2>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Ay-Bey — আর্থিক ড্যাশবোর্ড</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="w-full sm:w-auto px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-black shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={18} />
                    নতুন ট্রিপ যোগ করুন
                </button>
            </div>

            {/* ── Summary Stats ───────────────────────── */}
            {summary && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryCard icon={Receipt} label="মোট আয়" value={`৳${fmt(summary.total_income)}`} color="bg-blue-600" shadow="shadow-blue-600/20" sub={selectedMonth ? monthOptions.find(m => m.val === selectedMonth)?.label : "গত ৩০ দিন"} />
                    <SummaryCard icon={Calculator} label="মোট ব্যয়" value={`৳${fmt(summary.total_expense)}`} color="bg-amber-500" shadow="shadow-amber-500/20" sub={selectedMonth ? monthOptions.find(m => m.val === selectedMonth)?.label : "গত ৩০ দিন"} />
                    <SummaryCard
                        icon={summary.profit_status === 'profit' ? TrendingUp : TrendingDown}
                        label="মুনাফা / ক্ষতি"
                        value={`৳${fmt(Math.abs(summary.total_revenue))}`}
                        color={summary.profit_status === 'profit' ? 'bg-emerald-500' : 'bg-red-500'}
                        shadow={summary.profit_status === 'profit' ? 'shadow-emerald-500/20' : 'shadow-red-500/20'}
                        sub={summary.profit_status === 'profit' ? '✅ লাভ হয়েছে' : '❌ ক্ষতি হয়েছে'}
                        textColor={summary.profit_status === 'profit' ? 'text-emerald-600' : 'text-red-600'}
                    />
                    <SummaryCard icon={Truck} label="মোট ট্রিপ" value={fmt(summary.total_trips)} color="bg-violet-600" shadow="shadow-violet-600/20" sub={selectedMonth ? monthOptions.find(m => m.val === selectedMonth)?.label : "গত ৩০ দিন"} />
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
                        {trucks.map(t => <option key={t.id} value={t.id}>{t.truck_name || t.name}</option>)}
                    </select>

                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">সর্বশেষ ৩০ দিন</option>
                        {monthOptions.map(m => <option key={m.val} value={m.val}>{m.label}</option>)}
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
                                        <td className="px-5 py-4 text-center whitespace-nowrap space-x-2">
                                            {trip.status === 'completed' && (
                                                <button onClick={() => openEdit(trip)}
                                                    className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                                                    সম্পাদনা
                                                </button>
                                            )}
                                            <button onClick={() => deleteTrip(trip.id)}
                                                className="text-xs font-bold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                                                মুছুন
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Create Trip Modal ───────────────────────────────────── */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setIsCreateModalOpen(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl p-8 my-8 space-y-6" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                                    <Plus size={20} />
                                </div>
                                <h3 className="font-black text-slate-900 text-lg">নতুন ট্রিপ যোগ করুন</h3>
                            </div>
                            <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-wider">গাড়ি</label>
                                    <select
                                        required
                                        value={createForm.truck_id}
                                        onChange={e => setCreateForm(f => ({ ...f, truck_id: e.target.value }))}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                                    >
                                        <option value="">গাড়ি নির্বাচন করুন</option>
                                        {trucks.map(t => <option key={t.id} value={t.id}>{t.truck_name || t.name} ({t.plate_number})</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-wider">তারিখ</label>
                                    <input
                                        type="date" required
                                        value={createForm.trip_date}
                                        onChange={e => setCreateForm(f => ({ ...f, trip_date: e.target.value }))}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-wider">কোথা থেকে</label>
                                    <input
                                        type="text" required placeholder="যাত্রা স্থান"
                                        value={createForm.start_location}
                                        onChange={e => setCreateForm(f => ({ ...f, start_location: e.target.value }))}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-wider">কোথায়</label>
                                    <input
                                        type="text" required placeholder="গন্তব্য"
                                        value={createForm.end_location}
                                        onChange={e => setCreateForm(f => ({ ...f, end_location: e.target.value }))}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                                    />
                                </div>
                            </div>

                            <hr className="border-slate-100" />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                <CostInput icon={Receipt} label="ভাড়া / আয়" value={createForm.trip_income} onChange={v => setCreateForm(f => ({ ...f, trip_income: v }))} color="text-blue-500" />
                                <CostInput icon={Fuel} label="জ্বালানি খরচ" value={createForm.fuel_cost} onChange={v => setCreateForm(f => ({ ...f, fuel_cost: v }))} color="text-amber-500" />
                                <CostInput icon={Users} label="হেল্পার ফি" value={createForm.helper_bill} onChange={v => setCreateForm(f => ({ ...f, helper_bill: v }))} color="text-violet-500" />
                                <CostInput icon={DollarSign} label="ড্রাইভার ফি" value={createForm.driver_bill} onChange={v => setCreateForm(f => ({ ...f, driver_bill: v }))} color="text-emerald-500" />
                                <CostInput icon={Milestone} label="টোল ফি" value={createForm.toll_fee} onChange={v => setCreateForm(f => ({ ...f, toll_fee: v }))} color="text-rose-500" />
                            </div>

                            <div className={`p-5 rounded-2xl border ${calcCreateRevenue() >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'} transition-colors`}>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">নিট লাভ</p>
                                        <h4 className={`text-2xl font-black ${calcCreateRevenue() >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>৳{fmt(calcCreateRevenue())}</h4>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-slate-400">মোট খরচ: ৳{fmt((parseFloat(createForm.fuel_cost) || 0) + (parseFloat(createForm.driver_bill) || 0) + (parseFloat(createForm.helper_bill) || 0) + (parseFloat(createForm.toll_fee) || 0))}</p>
                                    </div>
                                </div>
                            </div>

                            <button type="submit" disabled={creating} className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                                {creating ? 'সেভ হচ্ছে...' : 'ট্রিপ সংরক্ষণ করুন'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Edit Finance Modal ───────────────────────────────────── */}
            {editTrip && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditTrip(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 space-y-6" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                                    <Calculator size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-900 text-lg">আয়-ব্যয় সম্পাদন</h3>
                                    <p className="text-xs text-slate-500 font-bold uppercase">{editTrip.truck_name} — {editTrip.plate_number}</p>
                                </div>
                            </div>
                            <button onClick={() => setEditTrip(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
                        </div>

                        <div className="space-y-4">
                            <CostInput icon={Receipt} label="ট্রিপ আয়" name="trip_income" value={editForm.trip_income} onChange={v => setEditForm(f => ({ ...f, trip_income: v }))} color="text-blue-500" />
                            <CostInput icon={Fuel} label="জ্বালানি খরচ" name="fuel_cost" value={editForm.fuel_cost} onChange={v => setEditForm(f => ({ ...f, fuel_cost: v }))} color="text-amber-500" />
                            <CostInput icon={Users} label="হেল্পার খরচ" name="helper_bill" value={editForm.helper_bill} onChange={v => setEditForm(f => ({ ...f, helper_bill: v }))} color="text-violet-500" />
                            <CostInput icon={DollarSign} label="ড্রাইভার খরচ" name="driver_bill" value={editForm.driver_bill} onChange={v => setEditForm(f => ({ ...f, driver_bill: v }))} color="text-emerald-500" />
                            <CostInput icon={Milestone} label="টোল ফি" name="toll_fee" value={editForm.toll_fee} onChange={v => setEditForm(f => ({ ...f, toll_fee: v }))} color="text-rose-500" />
                        </div>

                        <div className={`p-5 rounded-2xl border ${revenue >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'} space-y-3`}>
                            <div className="flex justify-between text-sm"><span className="text-slate-500 font-bold">আয়</span><span className="font-bold text-blue-600">৳{fmt(editForm.trip_income)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-slate-500 font-bold">মোট ব্যয়</span><span className="font-bold text-amber-600">৳{fmt(totalExpense)}</span></div>
                            <hr className="border-slate-200" />
                            <div className={`flex justify-between text-lg font-black ${revenue >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                <span>নিট লাভ</span><span>{revenue >= 0 ? '+' : ''}৳{fmt(revenue)}</span>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setEditTrip(null)} className="flex-1 py-3.5 border-2 border-slate-100 rounded-xl font-black text-slate-500 hover:bg-slate-50 transition-colors">বাতিল</button>
                            <button onClick={saveFinance} disabled={saving}
                                className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50">
                                {saving ? 'সেভ হচ্ছে...' : 'আপডেট করুন'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* ── Floating Action Button (FAB) ── */}
            <button
                onClick={() => setIsCreateModalOpen(true)}
                className="fixed bottom-8 right-8 w-16 h-16 bg-rose-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group shadow-rose-500/30 sm:flex"
                title="নতুন ট্রিপ যোগ করুন"
            >
                <Plus size={32} className="group-hover:rotate-90 transition-transform duration-300" />
            </button>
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
