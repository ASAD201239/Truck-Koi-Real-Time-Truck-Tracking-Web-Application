import Sidebar from '../components/Sidebar';
import { Outlet, useLocation } from 'react-router-dom';

const pageTitles = {
    '/dashboard': 'ড্যাশবোর্ড',
    '/dashboard/trucks': 'ট্রাকসমূহ',
    '/dashboard/drivers': 'ড্রাইভারসমূহ',
    '/dashboard/subscriptions': 'সাবস্ক্রিপশন',
    '/dashboard/super-admin': 'সুপার এডমিন',
    '/dashboard/history': 'ইতিহাস',
    '/dashboard/settings': 'সেটিংস',
    '/dashboard/live-tracking': 'লাইভ ট্র্যাকিং',
    '/dashboard/ay-bey': 'আয়-ব্যয়',
    '/driver-dashboard': 'ড্যাশবোর্ড',
    '/driver-dashboard/live-tracking': 'লাইভ ট্র্যাকিং',
    '/driver-dashboard/history': 'ট্রিপ ইতিহাস',
    '/driver-dashboard/settings': 'সেটিংস',
};

export default function Layout({ user, onLogout }) {
    const location = useLocation();
    const pageTitle = pageTitles[location.pathname] || 'ড্যাশবোর্ড';

    return (
        <div className="flex bg-slate-50 min-h-screen">
            <Sidebar user={user} onLogout={onLogout} />
            <main className="flex-1 flex flex-col min-h-screen overflow-auto">
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20">
                    <div className="flex items-center space-x-4">
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                            {pageTitle}
                        </h2>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-right mr-2 hidden md:block">
                            <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{user?.role}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-bold shadow-lg shadow-rose-500/20 border border-rose-400/20 transition-transform hover:scale-105 cursor-pointer">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                    </div>

                </header>
                <div className="p-8 flex-1">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
