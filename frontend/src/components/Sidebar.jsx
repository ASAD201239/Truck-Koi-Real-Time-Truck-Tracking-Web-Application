import { LayoutDashboard, Truck, Users, History, Settings, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../api/client';

const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Truck, label: 'Trucks', path: '/trucks' },
    { icon: Users, label: 'Drivers', path: '/drivers' },
    { icon: History, label: 'History', path: '/history' },
    { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Sidebar() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.get('/auth_api.php?action=logout');
            window.location.href = '/login'; // Refresh to clear state
        } catch (err) {
            console.error('Logout failed', err);
        }
    };

    return (
        <div className="w-64 h-screen bg-slate-900 text-white flex flex-col transition-all duration-300">
            <div className="p-6">
                <h1 className="text-2xl font-bold tracking-wider text-blue-400">TRACKER</h1>
                <p className="text-xs text-slate-400 mt-1 uppercase font-semibold">Fleet Management</p>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 group ${isActive
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon size={20} className="transition-transform group-hover:scale-110" />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 w-full p-3 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
}
