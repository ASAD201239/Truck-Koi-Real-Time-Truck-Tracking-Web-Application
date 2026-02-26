import { LayoutDashboard, Truck, Users, History, Settings, LogOut, CreditCard, ShieldCheck, Navigation, BarChart3 } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { clearAuth } from '../App';

const WAMP_BASE = 'http://localhost';

export default function Sidebar({ user, onLogout }) {
    const navigate = useNavigate();
    const isDriver = user?.role === 'driver';

    // ── Build nav items based on role ──────────────────────────────────────
    const navItems = [];

    if (isDriver) {
        // Driver sees limited menu
        navItems.push(
            { icon: LayoutDashboard, label: 'ড্যাশবোর্ড', path: '/driver-dashboard' },
            { icon: Navigation, label: 'লাইভ ট্র্যাকিং', path: '/driver-dashboard/live-tracking' },
            { icon: History, label: 'ট্রিপ ইতিহাস', path: '/driver-dashboard/history' },
            { icon: Settings, label: 'সেটিংস', path: '/driver-dashboard/settings' },
        );
    } else {
        // Owner / Super Admin sees full menu
        navItems.push(
            { icon: LayoutDashboard, label: 'ড্যাশবোর্ড', path: '/dashboard' },
            { icon: Navigation, label: 'লাইভ ট্র্যাকিং', path: '/dashboard/live-tracking' },
            { icon: Truck, label: 'ট্রাকসমূহ', path: '/dashboard/trucks' },
            { icon: Users, label: 'ড্রাইভার', path: '/dashboard/drivers' },
            { icon: BarChart3, label: 'আয়-ব্যয়', path: '/dashboard/ay-bey' },
            { icon: CreditCard, label: 'সাবস্ক্রিপশন', path: '/dashboard/subscriptions' },
            { icon: History, label: 'রুট ইতিহাস', path: '/dashboard/history' },
            { icon: Settings, label: 'সেটিংস', path: '/dashboard/settings' },
        );

        if (user?.role === 'super_admin') {
            navItems.splice(1, 0, { icon: ShieldCheck, label: 'সুপার এডমিন', path: '/dashboard/super-admin' });
        }
    }

    // ── Logout ─────────────────────────────────────────────────────────────
    const handleLogout = async () => {
        try {
            await api.post('/auth_api.php', { action: 'logout' });
        } catch (err) {
            console.error('Logout error', err);
        }
        clearAuth();
        if (onLogout) onLogout();
        navigate('/welcome');
    };

    // ── Role label ─────────────────────────────────────────────────────────
    const roleLabel = user?.role === 'super_admin'
        ? 'সুপার এডমিন'
        : user?.role === 'driver'
            ? 'ড্রাইভার'
            : 'মালিক';

    return (
        <div className="w-64 h-screen bg-slate-900 text-white flex flex-col transition-all duration-300">
            <div className="p-6">
                <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/30">
                        <Truck size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-white leading-none">TRACKER</h1>
                        <p className="text-[10px] text-rose-500 uppercase font-bold tracking-[0.3em] leading-none mt-1">ট্রাক কই</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-1 mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/dashboard' || item.path === '/driver-dashboard'}
                        className={({ isActive }) =>
                            `flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 group ${isActive
                                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20 shadow-sm shadow-rose-500/10'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon size={18} className="transition-transform group-hover:scale-110" />
                        <span className="font-medium text-sm">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center space-x-3 p-3 mb-2 bg-slate-800/50 rounded-xl border border-slate-700/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-bold shadow-lg border border-rose-400/20 overflow-hidden">
                        {user?.profileImage ? (
                            <img
                                src={user.profileImage.startsWith('http') ? user.profileImage : WAMP_BASE + user.profileImage}
                                alt={user?.name}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        ) : (
                            user?.name?.charAt(0).toUpperCase() || 'U'
                        )}
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-bold text-slate-200 truncate">{user?.name}</p>
                        <p className="text-[10px] text-rose-500 uppercase font-bold tracking-tighter">{roleLabel}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 w-full p-3 text-slate-500 hover:text-rose-500 hover:bg-rose-500/5 rounded-xl transition-all group"
                >
                    <LogOut size={18} className="group-hover:translate-x-1 transition-transform" />
                    <span className="font-medium text-sm">লগআউট</span>
                </button>
            </div>
        </div>
    );
}
