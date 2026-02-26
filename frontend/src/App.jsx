import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Trucks from './pages/Trucks';
import Drivers from './pages/Drivers';
import Subscriptions from './pages/Subscriptions';
import SuperAdmin from './pages/SuperAdmin';
import LiveTracking from './pages/LiveTracking';
import AyBey from './pages/AyBey';

import Landing from './pages/Landing';
import OwnerLogin from './pages/OwnerLogin';
import DriverLogin from './pages/DriverLogin';
import OwnerRegister from './pages/OwnerRegister';
import DriverRegister from './pages/DriverRegister';

import api from './api/client';

// ── Read stored auth from localStorage ───────────────────────────────────────
function getStoredUser() {
  try {
    const token = localStorage.getItem('auth_token');
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (!token || !user) return null;

    // Decode JWT payload (middle part) and check expiry
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const padded = parts[1] + '='.repeat((4 - parts[1].length % 4) % 4);
    const payload = JSON.parse(atob(padded));
    if (!payload.exp || payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

// ── Save auth to localStorage ─────────────────────────────────────────────────
export function saveAuth(token, user) {
  localStorage.setItem('auth_token', token);
  localStorage.setItem('auth_user', JSON.stringify(user));
}

// ── Clear auth ────────────────────────────────────────────────────────────────
export function clearAuth() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
}

// ── Determine redirect path based on role ────────────────────────────────────
function defaultPath(user) {
  if (!user) return '/welcome';
  return user.role === 'driver' ? '/driver-dashboard' : '/dashboard';
}

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(!getStoredUser()); // skip loading if JWT already present

  // If no local JWT, try server session (PHP session fallback)
  useEffect(() => {
    if (user) { setLoading(false); return; }

    api.get('/auth_api.php?action=check_session')
      .then(res => {
        if (res.data.success) {
          setUser(res.data.user);
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  // ── Loading spinner ─────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 animate-pulse text-sm font-bold uppercase tracking-widest">লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  const isOwner = user?.role === 'owner' || user?.role === 'super_admin';
  const isDriver = user?.role === 'driver';
  const homePath = defaultPath(user);

  // ── Logout handler ──────────────────────────────────────────────────────
  const handleLogout = async () => {
    try { await api.post('/auth_api.php', { action: 'logout' }); } catch { }
    clearAuth();
    setUser(null);
  };

  return (
    <Router basename="/tracker/app">
      <Routes>
        {/* ── Public pages ─────────────────────────────────────── */}
        <Route path="/welcome"
          element={!user ? <Landing /> : <Navigate to={homePath} />} />

        <Route path="/login/owner"
          element={!user
            ? <OwnerLogin setUser={setUser} />
            : <Navigate to={homePath} />} />

        <Route path="/login/driver"
          element={!user
            ? <DriverLogin setUser={setUser} />
            : <Navigate to={homePath} />} />

        <Route path="/register/owner"
          element={!user
            ? <OwnerRegister setUser={setUser} />
            : <Navigate to={homePath} />} />

        <Route path="/register/driver"
          element={!user
            ? <DriverRegister setUser={setUser} />
            : <Navigate to={homePath} />} />

        {/* ── Root redirect ─────────────────────────────────────── */}
        <Route path="/"
          element={<Navigate to={homePath} />} />

        {/* ── Owner Dashboard (role: owner / super_admin) ──────── */}
        <Route path="/dashboard"
          element={user
            ? <DashboardLayout user={user} onLogout={handleLogout} />
            : <Navigate to="/welcome" />}>
          <Route index element={<Dashboard />} />
          <Route path="trucks" element={isOwner ? <Trucks /> : <Navigate to="/driver-dashboard" />} />
          <Route path="drivers" element={isOwner ? <Drivers /> : <Navigate to="/driver-dashboard" />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="live-tracking" element={<LiveTracking />} />
          <Route path="ay-bey" element={isOwner ? <AyBey /> : <Navigate to="/driver-dashboard" />} />
          {user?.role === 'super_admin' && (
            <Route path="super-admin" element={<SuperAdmin />} />
          )}
          <Route path="history" element={<div className="p-8 text-center text-slate-500">ইতিহাস আসছে...</div>} />
          <Route path="settings" element={<div className="p-8 text-center text-slate-500">সেটিংস আসছে...</div>} />
        </Route>

        {/* ── Driver Dashboard (role: driver) ───────────────────── */}
        <Route path="/driver-dashboard"
          element={user
            ? <DashboardLayout user={user} onLogout={handleLogout} />
            : <Navigate to="/welcome" />}>
          <Route index element={<Dashboard />} />
          <Route path="live-tracking" element={<LiveTracking />} />
          <Route path="history" element={<div className="p-8 text-center text-slate-500">ট্রিপ ইতিহাস আসছে...</div>} />
          <Route path="settings" element={<div className="p-8 text-center text-slate-500">সেটিংস আসছে...</div>} />
        </Route>

        {/* ── Catch-all ─────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to={homePath} />} />
      </Routes>
    </Router>
  );
}

export default App;
