import Sidebar from '../components/Sidebar';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const WAMP_BASE = 'http://localhost';

const pageTitles = {
    '/dashboard': 'ড্যাশবোর্ড',
    '/dashboard/trucks': 'ট্রাকসমূহ',
    '/dashboard/drivers': 'ড্রাইভারসমূহ',
    '/dashboard/subscriptions': 'সাবস্ক্রিপশন',
    '/dashboard/super-admin': 'সুপার এডমিন',
    '/dashboard/history': 'রুট ইতিহাস',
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
    const navigate = useNavigate();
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
                    <div className="flex items-center space-x-3">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                            <p className="text-[10px] text-rose-500 uppercase font-bold tracking-widest">
                                {user?.role === 'super_admin' ? 'সুপার এডমিন' : user?.role === 'driver' ? 'ড্রাইভার' : 'মালিক'}
                            </p>
                        </div>

                        {/* Profile Avatar - shows photo or fallback initial */}
                        <button
                            onClick={() => navigate(user?.role === 'driver' ? '/driver-dashboard/settings' : '/dashboard/settings')}
                            className="relative group focus:outline-none"
                            title="প্রোফাইল সেটিংস"
                        >
                            <div className="w-11 h-11 rounded-xl overflow-hidden border-2 border-rose-400/30 shadow-lg shadow-rose-500/20 transition-all duration-300 group-hover:scale-105 group-hover:border-rose-500">
                                {user?.profileImage ? (
                                    <img
                                        src={user.profileImage.startsWith('http') ? user.profileImage : WAMP_BASE + user.profileImage}
                                        alt={user?.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                    />
                                ) : null}
                                <div
                                    className="w-full h-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-black text-base"
                                    style={{ display: user?.profileImage ? 'none' : 'flex' }}
                                >
                                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            </div>
                            {/* Online dot */}
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                        </button>
                    </div>

                </header>
                <div className="p-8 flex-1">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
