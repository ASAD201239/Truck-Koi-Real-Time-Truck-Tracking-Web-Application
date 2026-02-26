import { useState, useEffect } from 'react';
import { Users, Activity, Trash2, Calendar, ShieldAlert, CheckCircle2 } from 'lucide-react';
import api from '../api/client';

export default function SuperAdmin() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [allDevices, setAllDevices] = useState([]);
    const [activeTab, setActiveTab] = useState('users');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [statsRes, usersRes, devRes] = await Promise.all([
                    api.get('/admin_api.php?action=stats'),
                    api.get('/admin_api.php?action=list_users'),
                    api.get('/admin_api.php?action=list_all_devices')
                ]);
                if (statsRes.data.success) setStats(statsRes.data.stats);
                if (usersRes.data.success) setUsers(usersRes.data.data);
                if (devRes.data.success) setAllDevices(devRes.data.data);
            } catch (err) {
                console.error('Failed to fetch admin data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAdminData();
    }, []);

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user? This action is IRREVERSIBLE.')) return;
        try {
            const res = await api.post('/admin_api.php', { action: 'delete_user', user_id: id });
            if (res.data.success) {
                setUsers(users.filter(u => u.id !== id));
                alert('User deleted successfully');
            } else {
                alert(res.data.message);
            }
        } catch (err) {
            alert('Failed to delete user');
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Admin Panel...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">সুপার এডমিন কন্ট্রোল প্যানেল</h1>
                    <p className="text-slate-500 mt-1">পুরো সিস্টেম পরিচালনা এবং ব্যবহারকারী ম্যানেজমেন্ট</p>
                </div>
                <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'users' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        ব্যবহারকারীগণ
                    </button>
                    <button
                        onClick={() => setActiveTab('devices')}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'devices' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        সব ডিভাইস
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'মোট ব্যবহারকারী', value: stats?.users, icon: Users, color: 'rose' },
                    { label: 'মোট ট্রাক', value: stats?.trucks, icon: Activity, color: 'blue' },
                    { label: 'মোট ডিভাইস', value: stats?.devices, icon: ShieldAlert, color: 'purple' },
                    { label: 'মেয়াদ উত্তীর্ণ', value: stats?.expired, icon: Calendar, color: 'amber' },
                ].map((item, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-2xl bg-${item.color}-500/10 flex items-center justify-center text-${item.color}-500`}>
                            <item.icon size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.label}</p>
                            <p className="text-2xl font-black text-slate-900">{item.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-md overflow-hidden">
                {activeTab === 'users' ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 italic">
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">ID</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">ব্যবহারকারী</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">ফোন নাম্বার</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">রোল</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter text-right">অ্যাকশন</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {users.map(u => (
                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 font-mono text-xs text-slate-400">#{u.id}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-500 font-bold text-xs uppercase">
                                                    {u.name.charAt(0)}
                                                </div>
                                                <span className="font-bold text-slate-800">{u.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{u.phone}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${u.role === 'super_admin' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {u.id !== 1 && (
                                                <button
                                                    onClick={() => deleteUser(u.id)}
                                                    className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">ডিভাইস ID</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">মালিক</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">পেমেন্ট</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">মেয়াদ উত্তীর্ণ</th>
                                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter text-right">অ্যাকশন</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {allDevices.map(dev => (
                                    <tr key={dev.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 font-bold text-slate-800">{dev.device_id}</td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-medium text-slate-600">{dev.owner_name || 'বিক্রি হয়নি'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${dev.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                                {dev.payment_status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium">
                                            {new Date(dev.expiry_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-xs font-bold text-rose-500 hover:underline">মেয়াদ বাড়ান</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Security Banner */}
            <div className="bg-gradient-to-r from-rose-500 to-rose-600 rounded-3xl p-6 text-white flex items-center justify-between shadow-xl shadow-rose-500/20">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <ShieldAlert size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">সিস্টেম সিকিউরিটি এনফোর্সমেন্ট</h3>
                        <p className="text-rose-100 text-sm opacity-90">ডিভাইস আনবাইন্ডিং বা ইউজার ডিলিশনের ক্ষেত্রে সতর্কতা অবলম্বন করুন।</p>
                    </div>
                </div>
                <button className="bg-white text-rose-500 px-6 py-2 rounded-xl font-bold text-sm hidden md:block">অডিট লগ দেখুন</button>
            </div>
        </div>
    );
}
