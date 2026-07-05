import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Reporting } from './pages/Reporting';
import { Animals } from './pages/Animals';
import { Counseling } from './pages/Counseling';
import { Analytics } from './pages/Analytics';
import { AdminLogs } from './pages/AdminLogs';

interface UserProfile {
  email: string;
  name: string;
  role: string;
}

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const fetchProfile = async (authToken: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/v1/auth/me', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error("Profile retrieval error:", err);
      handleLogout();
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile(token);
    } else {
      setIsInitializing(false);
    }
  }, [token]);

  const handleLogin = (accessToken: string, profile: UserProfile) => {
    localStorage.setItem('token', accessToken);
    setToken(accessToken);
    setUser(profile);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('active_adoption_id');
    setToken(null);
    setUser(null);
  };

  /* ── Loading splash ──────────────────────────────── */
  if (isInitializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#060814]">
        {/* Blueprint mesh grid (mirrors body) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Ambient orbs */}
        <div className="orb-indigo bg-indigo-600/10 blur-[140px] w-[400px] h-[400px] pointer-events-none absolute top-0 left-0" />
        <div className="orb-emerald bg-emerald-500/5  blur-[160px] w-[500px] h-[500px] pointer-events-none absolute bottom-0 right-0" />

        <div className="relative flex flex-col items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center font-extrabold text-white shadow-xl shadow-indigo-500/25 text-sm">
            PP
          </div>
          <div className="w-8 h-8 border-2 border-indigo-500/60 border-t-indigo-300 rounded-full animate-spin" />
          <p className="text-slate-500 text-xs tracking-widest uppercase font-medium">Initializing PawPilot…</p>
        </div>
      </div>
    );
  }

  /* ── Unauthenticated — login gate ────────────────── */
  if (!token || !user) {
    return (
      <Router>
        <Routes>
          <Route path="*" element={<Login onLogin={handleLogin} />} />
        </Routes>
      </Router>
    );
  }

  /* ── Authenticated dashboard shell ──────────────── */
  return (
    <Router>
      {/*
        Root shell: cosmos background (#060814) + blueprint mesh + ambient orbs.
        All content mounts on top of this layered canvas.
      */}
      <div className="relative min-h-screen flex overflow-hidden" style={{ backgroundColor: '#060814' }}>

        {/* ── Blueprint mesh grid overlay (covers entire viewport) ── */}
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* ── Ambient luminous orb — top-left indigo ── */}
        <div
          className="orb-indigo bg-indigo-600/10 blur-[140px] w-[500px] h-[500px] pointer-events-none absolute top-[-60px] left-[-60px] z-0"
        />

        {/* ── Ambient luminous orb — bottom-right emerald ── */}
        <div
          className="orb-emerald bg-emerald-500/5 blur-[160px] w-[600px] h-[600px] pointer-events-none absolute bottom-[-80px] right-[-80px] z-0"
        />

        {/* ── Sidebar navigation (fixed, sits above orbs) ── */}
        <Navigation user={user} onLogout={handleLogout} />

        {/* ── Main content pane ── */}
        <main className="relative z-10 flex-1 ml-64 p-8 min-h-screen overflow-x-hidden">
          <Routes>
            <Route path="/dashboard"  element={<Dashboard />} />
            <Route path="/report"     element={<Reporting />} />
            <Route path="/animals"    element={<Animals />} />
            <Route path="/counseling" element={<Counseling />} />

            {/* Role-gated routes */}
            {['NGO Admin', 'Super Admin'].includes(user.role) ? (
              <Route path="/analytics" element={<Analytics />} />
            ) : (
              <Route path="/analytics" element={<Navigate to="/dashboard" replace />} />
            )}

            {['NGO Admin', 'Super Admin', 'Adoption Counselor'].includes(user.role) ? (
              <Route path="/admin" element={<AdminLogs />} />
            ) : (
              <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
            )}

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
