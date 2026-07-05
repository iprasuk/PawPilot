import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock } from 'lucide-react';

interface LoginProps {
  onLogin: (token: string, user: { email: string; name: string; role: string }) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await fetch('http://localhost:8000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });

      if (!response.ok) {
        throw new Error('Invalid email or password');
      }

      const tokenData = await response.json();
      
      // Fetch user profile info
      const profileResponse = await fetch('http://localhost:8000/api/v1/auth/me', {
        headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
      });
      
      const userData = await profileResponse.json();
      onLogin(tokenData.access_token, userData);
    } catch (err: any) {
      setError(err.message || 'Connection to backend failed');
    } finally {
      setIsLoading(false);
    }
  };

  const selectQuickRole = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative p-6">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card p-8 space-y-6 pulse-glow-indigo">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">Welcome to PawPilot</h2>
          <p className="text-xs text-slate-400">AI-Powered Animal Rescue Operating System</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-400 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-4 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="counselor@pawpilot.org"
                className="w-full glass-input pl-11 py-3 text-sm"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-4 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass-input pl-11 py-3 text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-indigo-400 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-white/5 pt-6 space-y-3">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider text-center">
            Quick Dev Accounts (Password: "password")
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => selectQuickRole("prasuk@pawpilot.org", "password")}
              className="py-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-300 hover:bg-indigo-950/60 transition-all text-[11px] font-bold border-indigo-500/20 text-indigo-300"
            >
              Prasuk (Admin)
            </button>
            <button
              onClick={() => selectQuickRole("prasuk.adopter@gmail.com", "password")}
              className="py-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-300 hover:bg-emerald-950/60 transition-all text-[11px] font-bold border-emerald-500/20 text-emerald-300"
            >
              Prasuk (Adopter)
            </button>
            <button
              onClick={() => selectQuickRole("admin@pawpilot.org", "password")}
              className="py-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-300 hover:bg-slate-800/60 transition-all text-[11px]"
            >
              NGO Admin
            </button>
            <button
              onClick={() => selectQuickRole("counselor@pawpilot.org", "password")}
              className="py-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-300 hover:bg-slate-800/60 transition-all text-[11px]"
            >
              Counselor
            </button>
            <button
              onClick={() => selectQuickRole("sunita@pawpilot.org", "password")}
              className="py-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-300 hover:bg-slate-800/60 transition-all text-[11px]"
            >
              Volunteer (Sunita)
            </button>
            <button
              onClick={() => selectQuickRole("adopter@gmail.com", "password")}
              className="py-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-300 hover:bg-slate-800/60 transition-all text-[11px]"
            >
              Adopter (John)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
