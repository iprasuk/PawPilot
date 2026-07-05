import React, { useEffect, useState } from 'react';
import { 
  Cat, 
  AlertOctagon, 
  Activity, 
  Home, 
  ClipboardList, 
  MapPin, 
  RefreshCw,
  Clock
} from 'lucide-react';

interface DashboardStats {
  animals_rescued: number;
  pending_rescue: number;
  medical_cases: number;
  available_adoption: number;
  adoption_requests: number;
  pending_counseling: number;
  pending_verification: number;
  upcoming_vaccinations: number;
  volunteer_workload: Array<{ volunteer_name: string; active_tasks: number; availability: boolean }>;
  recent_audit_logs: Array<{ id: number; action: string; details: string; timestamp: string }>;
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [simLogs, setSimLogs] = useState<string[]>([]);

  const startSimulation = () => {
    setIsSimulating(true);
    setSimStep(0);
    setSimLogs(["T=0s: Rescuer Sunita Rao dispatched from PawPilot Clinic."]);
    
    let step = 0;
    const intervals = [
      "T=2s: Crossing Silk Board junction. Route optimized by AI.",
      "T=4s: AI Triage Update: Animal moved 100m, recalculating route...",
      "T=6s: Arrived at Indiranagar metro pillar. Beginning calm approach."
    ];

    const intervalId = setInterval(() => {
      step += 1;
      setSimStep(step);
      if (step <= 3) {
        setSimLogs(prev => [...prev, intervals[step - 1]]);
      } else {
        clearInterval(intervalId);
        setIsSimulating(false);
      }
    }, 2000);
  };

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/analytics/dashboard-stats');
      if (!response.ok) throw new Error('Failed to retrieve statistics');
      const data = await response.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Could not connect to PawPilot API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-slate-800 rounded-lg w-48"></div>
          <div className="h-10 bg-slate-800 rounded-lg w-28"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900/60 border border-white/5 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[400px] bg-slate-900/60 border border-white/5 rounded-2xl"></div>
          <div className="h-[400px] bg-slate-900/60 border border-white/5 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">NGO Command Center</h1>
          <p className="text-slate-400 text-xs mt-0.5">Real-time status metrics and multi-agent workflow tracking</p>
        </div>
        <button
          onClick={fetchStats}
          className="glass-button bg-slate-800/50 text-slate-300 hover:bg-slate-800/90 flex items-center gap-2 text-xs py-2.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {/* Statistics Grid */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Cat className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Rescued</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.animals_rescued}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl">
              <AlertOctagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Rescues</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.pending_rescue}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Medical Cases</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.medical_cases}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
              <Home className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Available for Adoption</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.available_adoption}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Active Adoptions</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.adoption_requests}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-violet-500/10 text-violet-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Counseling</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.pending_counseling}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Verification</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.pending_verification}</h3>
            </div>
          </div>

          <div className="glass-card flex items-center gap-5">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Upcoming Vaccines</p>
              <h3 className="text-2xl font-extrabold text-white mt-0.5">{stats.upcoming_vaccinations}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Interactive Map & Live logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Map */}
        <div className="lg:col-span-2 glass-card flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Live Rescue & Asset Map</h2>
            <div className="flex gap-2">
              <button
                onClick={startSimulation}
                disabled={isSimulating}
                className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/25 px-2.5 py-1 rounded font-bold uppercase tracking-wider hover:bg-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isSimulating ? "Simulating Rescue..." : "Simulate Rescue Route"}
              </button>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded font-bold uppercase tracking-wider">
                Real-time Coordinates
              </span>
            </div>
          </div>
          <div className="flex-1 rounded-xl bg-slate-950/80 border border-white/5 relative overflow-hidden flex items-center justify-center">
            {/* Visual SVG map background showing mock locations */}
            <svg className="w-full h-full opacity-60 absolute inset-0" viewBox="0 0 800 400" fill="none">
              <defs>
                <radialGradient id="hologramGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(99, 102, 241, 0.15)" />
                  <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
                </radialGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Holographic radial glow and mesh lines */}
              <circle cx="400" cy="200" r="300" fill="url(#hologramGlow)" className="animate-pulse" />
              
              {/* Interconnecting mesh network lines */}
              <line x1="120" y1="300" x2="200" y2="133" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1.5" />
              <line x1="200" y1="133" x2="400" y2="266" stroke="rgba(16, 185, 129, 0.08)" strokeWidth="1.5" />
              <line x1="400" y1="266" x2="520" y2="310" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1.5" />
              <line x1="520" y1="310" x2="720" y2="260" stroke="rgba(16, 185, 129, 0.08)" strokeWidth="1.5" />
              
              {/* Glowing active node intersections */}
              <circle cx="200" cy="133" r="3" fill="rgba(99, 102, 241, 0.6)" filter="url(#glow)" />
              <circle cx="400" cy="266" r="3" fill="rgba(99, 102, 241, 0.6)" filter="url(#glow)" />
              
              <path d="M 50 150 Q 250 80 450 160 T 750 120" stroke="rgba(99, 102, 241, 0.2)" strokeWidth="2" fill="none" strokeDasharray="5,5" />
              <path d="M 120 300 Q 320 220 520 310 T 720 260" stroke="rgba(16, 185, 129, 0.15)" strokeWidth="1.5" fill="none" />
              
              {/* Simulated Route Path */}
              {isSimulating && (
                <path 
                  d="M 400 266 Q 300 200 200 133" 
                  stroke="#6366f1" 
                  strokeWidth="3" 
                  fill="none" 
                  strokeDasharray="8,8"
                  className="animate-pulse"
                />
              )}
              
              {/* Grid dots */}
              {[...Array(20)].map((_, x) => 
                [...Array(10)].map((_, y) => (
                  <circle key={`${x}-${y}`} cx={x * 40 + 20} cy={y * 40 + 20} r="1" fill="rgba(255,255,255,0.06)" />
                ))
              )}
            </svg>

            {/* Simulated Rescue Vehicle */}
            {isSimulating && (
              <div 
                className="absolute w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-[2000ms] ease-linear shadow-lg shadow-indigo-500/35 z-10"
                style={{
                  left: simStep === 0 ? "50%" : simStep === 1 ? "44%" : simStep === 2 ? "35%" : "25%",
                  top: simStep === 0 ? "66%" : simStep === 1 ? "57%" : simStep === 2 ? "45%" : "33%"
                }}
              >
                🚑
              </div>
            )}

            {/* Simulation Log HUD */}
            {isSimulating && (
              <div className="absolute top-3 left-3 bg-slate-900/90 border border-white/10 rounded-xl p-3 w-72 text-[9px] shadow-2xl z-20 space-y-1">
                <p className="font-bold text-indigo-400 uppercase tracking-wider">AI Route Planning HUD</p>
                <div className="space-y-1 max-h-[80px] overflow-y-auto font-mono text-slate-300">
                  {simLogs.map((l, i) => (
                    <p key={i} className="truncate">{l}</p>
                  ))}
                </div>
              </div>
            )}
            
            {/* Map Markers */}
            <div className="absolute top-1/3 left-1/4 group cursor-pointer flex flex-col items-center">
              <div className="w-4 h-4 rounded-full bg-rose-500 animate-ping absolute"></div>
              <div className="w-4 h-4 rounded-full bg-rose-500 border-2 border-white flex items-center justify-center shadow-lg relative">
                <AlertOctagon className="w-2.5 h-2.5 text-white" />
              </div>
              <div className="bg-slate-900 border border-white/10 rounded-lg p-2 mt-2 hidden group-hover:block text-[10px] w-36 shadow-xl z-10">
                <p className="font-bold text-slate-100">Injured Puppy</p>
                <p className="text-rose-400 font-semibold mt-0.5">Urgency: Critical</p>
                <p className="text-slate-400 mt-0.5">Sunita Rao assigned</p>
              </div>
            </div>

            <div className="absolute bottom-1/3 left-1/2 group cursor-pointer flex flex-col items-center">
              <div className="w-4 h-4 rounded-full bg-indigo-500 border-2 border-white flex items-center justify-center shadow-lg relative">
                <MapPin className="w-2.5 h-2.5 text-white" />
              </div>
              <div className="bg-slate-900 border border-white/10 rounded-lg p-2 mt-2 hidden group-hover:block text-[10px] w-36 shadow-xl z-10">
                <p className="font-bold text-slate-100">PawPilot Clinic</p>
                <p className="text-indigo-400 mt-0.5">Capacity: 4/10 Animals</p>
              </div>
            </div>

            <div className="absolute top-1/4 right-1/4 group cursor-pointer flex flex-col items-center">
              <div className="w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-lg relative">
                <Home className="w-2.5 h-2.5 text-white" />
              </div>
              <div className="bg-slate-900 border border-white/10 rounded-lg p-2 mt-2 hidden group-hover:block text-[10px] w-36 shadow-xl z-10">
                <p className="font-bold text-slate-100">Foster Home (Arjun)</p>
                <p className="text-emerald-400 mt-0.5">Verified Safe</p>
              </div>
            </div>
            
            <span className="absolute bottom-3 left-3 text-[9px] text-slate-500 font-semibold uppercase tracking-widest bg-slate-900/80 px-2.5 py-1 rounded-md border border-white/5">
              Click markers to view details
            </span>
          </div>
        </div>

        {/* Volunteer Workload */}
        <div className="glass-card flex flex-col h-[400px]">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Volunteer Workload</h2>
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {stats?.volunteer_workload.map((v, i) => (
              <div key={i} className="p-3 bg-slate-900/40 border border-white/5 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-200">{v.volunteer_name}</span>
                  <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider ${
                    v.availability ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'
                  }`}>
                    {v.availability ? 'Active' : 'Offline'}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Concurrent Rescues</span>
                    <span className="font-bold">{v.active_tasks} / 3</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-white/5">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        v.active_tasks >= 3 ? 'bg-rose-500' : v.active_tasks >= 2 ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(100, (v.active_tasks / 3) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      {stats && (
        <div className="glass-card">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">System Audit Trail</h2>
          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
            {stats.recent_audit_logs.map((log) => (
              <div key={log.id} className="flex justify-between items-center text-xs p-2.5 bg-slate-950/40 rounded-lg border border-white/5 hover:border-white/10 transition-all">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold uppercase">
                    {log.action}
                  </span>
                  <span className="text-slate-300 font-medium">{log.details}</span>
                </div>
                <span className="text-[10px] text-slate-500">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
