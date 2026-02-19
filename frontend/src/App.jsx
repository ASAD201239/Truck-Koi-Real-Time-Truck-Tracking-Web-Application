import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Trucks from './pages/Trucks';
import Login from './pages/Login';

import api from './api/client';

// Placeholder components for other pages
const Placeholder = ({ title }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm min-h-[400px] flex items-center justify-center">
    <div className="text-center">
      <h3 className="text-2xl font-bold text-slate-800">{title}</h3>
      <p className="text-slate-500 mt-2">This module is under development.</p>
    </div>
  </div>
);

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.get('/auth_api.php?action=check_session');
        setIsAuthenticated(res.data.success);
      } catch (err) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  if (isAuthenticated === null) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />

        <Route path="/" element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard />} />
          <Route path="trucks" element={<Trucks />} />
          <Route path="drivers" element={<Placeholder title="Driver Management" />} />

          <Route path="history" element={<Placeholder title="History & Logs" />} />
          <Route path="settings" element={<Placeholder title="Settings" />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
