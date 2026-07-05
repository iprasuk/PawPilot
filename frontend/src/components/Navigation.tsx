import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileWarning, 
  Cat, 
  HeartHandshake, 
  BarChart3, 
  ShieldAlert, 
  LogOut,
  User as UserIcon
} from 'lucide-react';

interface NavigationProps {
  user: { email: string; name: string; role: string } | null;
  onLogout: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['*'] },
    { to: '/report', label: 'Report Incident', icon: FileWarning, roles: ['*'] },
    { to: '/animals', label: 'Animals Catalog', icon: Cat, roles: ['*'] },
    { to: '/counseling', label: 'Adoption Interview', icon: HeartHandshake, roles: ['*'] },
    { to: '/analytics', label: 'Observability & Analytics', icon: BarChart3, roles: ['NGO Admin', 'Super Admin'] },
    { to: '/admin', label: 'Admin Logs', icon: ShieldAlert, roles: ['NGO Admin', 'Super Admin', 'Adoption Counselor'] },
  ];

  const activeClass = "bg-indigo-500/15 text-indigo-200 border-l-[2px] border-indigo-400 shadow-[inset_0_0_12px_rgba(99,102,241,0.07)]";
  const inactiveClass = "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border-l-[2px] border-transparent transition-all duration-200";

  const visibleLinks = links.filter(link => 
    link.roles.includes('*') || link.roles.includes(user.role)
  );

  return (
    <aside className="w-64 flex flex-col h-screen fixed left-0 top-0 z-30"
      style={{
        background: 'rgba(6, 8, 20, 0.82)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '4px 0 32px rgba(0,0,0,0.4)',
      }}
    >
      <div className="p-5 border-b border-white/[0.06] flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center font-extrabold text-white text-sm shadow-lg shadow-indigo-500/25 ring-1 ring-white/10">
          PP
        </div>
        <div>
          <h1 className="font-extrabold text-base tracking-tight text-gradient-header">
            PawPilot
          </h1>
          <span className="text-[10px] text-indigo-400/70 uppercase tracking-widest font-semibold">
            Rescue OS
          </span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {visibleLinks.map((link) => {
          const isActive = location.pathname === link.to;
          const Icon = link.icon;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive ? activeClass : inactiveClass
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.06] space-y-3">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600/40 to-purple-600/30 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-100 truncate">{user.name}</p>
            <p className="text-[10px] text-indigo-400 font-medium truncate">{user.role}</p>
          </div>
        </div>
        
        <button
          onClick={() => {
            onLogout();
            navigate('/login');
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-400 hover:bg-rose-500/12 hover:border-rose-500/20 transition-all text-xs font-medium"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
