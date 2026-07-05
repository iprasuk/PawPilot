import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Send, HeartHandshake, Heart, Info, User, Bot, CheckCircle2, AlertTriangle, MessageSquare, ChevronRight } from 'lucide-react';

interface Message {
  sender: string;
  text: string;
  timestamp: string;
}

interface CounselingSession {
  id: number;
  adoption_id: number;
  messages_json: Message[];
  suitability_score: number;
  risk_score: number;
  strengths_json: string[];
  weaknesses_json: string[];
  follow_up_questions_json: string[];
  final_recommendation: string;
}

export const Counseling: React.FC = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<CounselingSession | null>(null);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  
  const [adoptionsList, setAdoptionsList] = useState<any[]>([]);
  const [selectedAdoptionId, setSelectedAdoptionId] = useState<string>('');
  const [hasNoAdoptions, setHasNoAdoptions] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchSessionDetails = async (adoptionId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/v1/adoptions/${adoptionId}/counseling`);
      if (!response.ok) {
        throw new Error('No active counseling session found');
      }
      const data = await response.json();
      setSession(data);
    } catch (err: any) {
      setError(err.message || 'Error pulling counseling session');
      setSession(null);
    }
  };

  const initializeCounseling = async () => {
    setIsLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      // 1. Fetch profile to get role
      const profileResp = await fetch('http://localhost:8000/api/v1/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!profileResp.ok) throw new Error("Failed to retrieve profile");
      const profile = await profileResp.json();

      // 2. Fetch adoptions list
      const adoptionsResp = await fetch('http://localhost:8000/api/v1/adoptions/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!adoptionsResp.ok) throw new Error("Failed to retrieve adoptions");
      const adoptions = await adoptionsResp.json();
      setAdoptionsList(adoptions);

      let targetAdoptionId = '';
      if (profile.role === 'Guest') {
        if (adoptions.length === 0) {
          setHasNoAdoptions(true);
          setIsLoading(false);
          return;
        }
        // Take the latest adoption
        const latest = adoptions[adoptions.length - 1];
        targetAdoptionId = latest.id.toString();
        localStorage.setItem('active_adoption_id', targetAdoptionId);
      } else {
        // For Admin/Counselor/Volunteer: check localStorage first, else default to first adoption if list is not empty
        const stored = localStorage.getItem('active_adoption_id');
        if (stored && adoptions.some((a: any) => a.id.toString() === stored)) {
          targetAdoptionId = stored;
        } else if (adoptions.length > 0) {
          targetAdoptionId = adoptions[0].id.toString();
          localStorage.setItem('active_adoption_id', targetAdoptionId);
        } else {
          setHasNoAdoptions(true);
          setIsLoading(false);
          return;
        }
      }

      setSelectedAdoptionId(targetAdoptionId);
      setHasNoAdoptions(false);
      await fetchSessionDetails(targetAdoptionId);
    } catch (err: any) {
      setError(err.message || 'Adoption screening records are empty');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initializeCounseling();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages_json]);

  const handleAdoptionChange = (newId: string) => {
    setSelectedAdoptionId(newId);
    localStorage.setItem('active_adoption_id', newId);
    fetchSessionDetails(newId);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !selectedAdoptionId) return;

    setIsSending(true);
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch(`http://localhost:8000/api/v1/adoptions/${selectedAdoptionId}/counseling/chat`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error('Failed to submit message to counselor');
      }

      const updatedSession = await response.json();
      setSession(updatedSession);
      setText('');
    } catch (err: any) {
      setError(err.message || 'Could not send chat message');
    } finally {
      setIsSending(false);
    }
  };

  const handleSuggestionClick = (q: string) => {
    setText(q);
  };

  if (isLoading && !session) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (hasNoAdoptions) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">AI Adoption Counselor</h1>
          <p className="text-slate-400 text-xs mt-0.5 font-medium">Interactive pre-screening evaluation chat. Answer questions to qualify for home verification.</p>
        </div>
        <div className="glass-card flex flex-col items-center justify-center text-center p-12 space-y-4 max-w-xl mx-auto mt-10">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <HeartHandshake className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-extrabold text-white">No Active Adoption Applications</h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md">
            To start your interactive screening interview, please first apply for adoption from the **Animals Catalog** by selecting an animal and clicking **"Adopt Me"**.
          </p>
          <button
            onClick={() => navigate('/animals')}
            className="glass-button-primary text-xs py-2 px-6 cursor-pointer"
          >
            Go to Animals Catalog
          </button>
        </div>
      </div>
    );
  }

  const activeAdoption = adoptionsList.find((a: any) => a.id.toString() === selectedAdoptionId);
  const animal = activeAdoption?.animal;

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <HeartHandshake className="w-8 h-8 text-indigo-400" />
            <span>AI Adoption Counselor</span>
          </h1>
          <p className="text-slate-400 text-xs mt-0.5 font-medium">
            Interactive pre-screening evaluation chat. Answer questions to qualify for home verification.
          </p>
        </div>

        {adoptionsList.length > 1 && (
          <div className="flex items-center gap-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-xl">
            <span className="text-[10px] text-slate-500 font-bold uppercase">Select Application:</span>
            <select
              value={selectedAdoptionId}
              onChange={(e) => handleAdoptionChange(e.target.value)}
              className="bg-transparent border-none text-[11px] text-slate-200 font-semibold outline-none cursor-pointer"
            >
              {adoptionsList.map((a) => (
                <option key={a.id} value={a.id.toString()} className="bg-slate-950">
                  {a.animal?.name ? `${a.animal.name} (#${a.id})` : `Adoption ID #${a.id}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Grid: 3 columns */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        
        {/* Column 1: Pet Profile Info (xl:col-span-3) */}
        <div className="xl:col-span-3 flex flex-col gap-6">
          <div className="glass-card flex-1 flex flex-col justify-between overflow-hidden relative">
            <div className="absolute top-3 right-3 z-10">
              <span className={`px-2 py-0.5 text-[9px] rounded font-bold uppercase tracking-wider ${
                activeAdoption?.status === 'approved' 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : activeAdoption?.status === 'verification_pending'
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}>
                {activeAdoption?.status?.replace('_', ' ') || 'Active'}
              </span>
            </div>

            <div className="space-y-4">
              {/* Pet Image / Gradient */}
              <div className="h-44 rounded-xl overflow-hidden relative border border-white/5 bg-gradient-to-tr from-slate-900 via-indigo-950 to-purple-950 flex items-center justify-center">
                {animal?.photo_url ? (
                  <img src={animal.photo_url} alt={animal.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center space-y-2">
                    <Heart className="w-12 h-12 text-indigo-400/40 mx-auto animate-pulse" />
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">No Photo Available</span>
                  </div>
                )}
                {/* Overlay Name */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 to-transparent p-4 pt-12">
                  <h3 className="text-lg font-extrabold text-white">{animal?.name || 'Sheru'}</h3>
                  <p className="text-[11px] text-slate-400">{animal?.breed || 'Desi Indie Mix'}</p>
                </div>
              </div>

              {/* Attributes details list */}
              <div className="space-y-2.5 px-1 text-xs">
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-500 font-bold uppercase text-[9px]">Age Range</span>
                  <span className="text-slate-300 font-medium">{animal?.age || 'Adult'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-500 font-bold uppercase text-[9px]">Size / Weight</span>
                  <span className="text-slate-300 font-medium">{animal?.size || 'Medium'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-500 font-bold uppercase text-[9px]">Apartment Safe</span>
                  <span className="text-slate-300 font-medium">{animal?.apartment_suitability || 'Yes'}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-500 font-bold uppercase text-[9px]">Adopter Score</span>
                  <span className="text-indigo-400 font-extrabold">{activeAdoption?.compatibility_score || 'N/A'}%</span>
                </div>
              </div>
            </div>

            {/* Matching Rationale Box */}
            <div className="mt-6 bg-slate-950/50 border border-white/5 p-3 rounded-xl space-y-2">
              <h4 className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                <span>Matching Rationale</span>
              </h4>
              <p className="text-[10px] text-slate-400 leading-normal italic">
                "{activeAdoption?.matching_rationale || 'AI evaluation pending initial conversations.'}"
              </p>
            </div>
          </div>
        </div>

        {/* Column 2: Live Counselor Chat Interface (xl:col-span-6) */}
        <div className="xl:col-span-6 flex flex-col glass-card min-h-[580px] h-full justify-between">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Live Pre-Screening</h3>
                <p className="text-[9px] text-slate-500">Secure AI Agent Session active</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-2.5 py-1 bg-slate-900 border border-white/5 rounded-lg text-[10px] text-slate-400 font-medium">
                Adoption Request ID: <span className="text-indigo-400 font-bold">#{selectedAdoptionId}</span>
              </div>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-4 max-h-[420px] scrollbar-thin text-xs">
            {session?.messages_json.map((msg, idx) => {
              const isUser = msg.sender === 'user';
              return (
                <div 
                  key={idx}
                  className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-[10px] flex-shrink-0 shadow-lg ${
                    isUser 
                      ? 'bg-slate-800 text-slate-200 border border-white/5' 
                      : 'bg-gradient-to-tr from-indigo-500 to-purple-600 text-white shadow-indigo-500/10'
                  }`}>
                    {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  
                  {/* Bubble body */}
                  <div className="space-y-1">
                    <div className={`p-3.5 rounded-2xl leading-relaxed text-slate-100 ${
                      isUser
                        ? 'bg-indigo-600/20 text-indigo-100 rounded-tr-none border border-indigo-500/25 shadow-md'
                        : 'bg-slate-900/60 text-slate-300 rounded-tl-none border border-white/5 shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-[10px] animate-pulse">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="p-3.5 bg-slate-900/60 border border-white/5 text-slate-400 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                  <span className="text-[11px] italic">Counselor is reviewing parameters...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form message input */}
          <form onSubmit={handleSend} className="relative pt-2 border-t border-white/5">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your response here..."
              disabled={isSending}
              className="w-full glass-input text-xs pl-4 pr-16 py-3.5 focus:border-indigo-500/50 transition-all rounded-xl placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={isSending || !text.trim()}
              className="absolute right-2 top-4 p-2 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/40 rounded-lg border border-indigo-500/30 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Column 3: AI Diagnostic & Scores (xl:col-span-3) */}
        <div className="xl:col-span-3 flex flex-col gap-6">
          {session && (
            <>
              {/* Radial Score Gauge Card */}
              <div className="glass-card space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>AI Pre-Screening Grades</span>
                </h3>

                <div className="grid grid-cols-2 gap-4 text-center">
                  {/* Suitability Gauge */}
                  <div className="space-y-2 flex flex-col items-center">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Suitability Grade</p>
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      {/* Circle track */}
                      <svg className="absolute w-full h-full transform -rotate-90">
                        <circle cx="40" cy="40" r="34" className="stroke-slate-900 fill-none" strokeWidth="6" />
                        <circle 
                          cx="40" cy="40" r="34" 
                          className="stroke-emerald-400 fill-none transition-all duration-1000" 
                          strokeWidth="6" 
                          strokeDasharray={`${2 * Math.PI * 34}`}
                          strokeDashoffset={`${2 * Math.PI * 34 * (1 - session.suitability_score / 100)}`}
                        />
                      </svg>
                      <span className="text-base font-extrabold text-emerald-400">{session.suitability_score}%</span>
                    </div>
                  </div>

                  {/* Risk Gauge */}
                  <div className="space-y-2 flex flex-col items-center">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Adopter Risk</p>
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="absolute w-full h-full transform -rotate-90">
                        <circle cx="40" cy="40" r="34" className="stroke-slate-900 fill-none" strokeWidth="6" />
                        <circle 
                          cx="40" cy="40" r="34" 
                          className="stroke-rose-400 fill-none transition-all duration-1000" 
                          strokeWidth="6" 
                          strokeDasharray={`${2 * Math.PI * 34}`}
                          strokeDashoffset={`${2 * Math.PI * 34 * (1 - session.risk_score / 100)}`}
                        />
                      </svg>
                      <span className="text-base font-extrabold text-rose-400">{session.risk_score}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Strengths & Warning flags details */}
              <div className="glass-card flex-1 space-y-4">
                <div className="space-y-2.5">
                  <h4 className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Identified Strengths</span>
                  </h4>
                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {session.strengths_json.length > 0 ? (
                      session.strengths_json.map((s, i) => (
                        <div key={i} className="flex gap-2 items-start text-[11px] text-slate-300 leading-relaxed bg-emerald-500/5 border border-emerald-500/10 p-2 rounded-lg">
                          <span className="text-emerald-400 text-xs font-bold leading-none">✓</span>
                          <span>{s}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-500 italic text-[10px] block pl-1">Analyzing conversation history...</span>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4 space-y-2.5">
                  <h4 className="text-[9px] font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Warning Flags / Risks</span>
                  </h4>
                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {session.weaknesses_json.length > 0 ? (
                      session.weaknesses_json.map((w, i) => (
                        <div key={i} className="flex gap-2 items-start text-[11px] text-slate-300 leading-relaxed bg-rose-500/5 border border-rose-500/10 p-2 rounded-lg">
                          <span className="text-rose-400 text-xs font-bold leading-none">⚠</span>
                          <span>{w}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-500 italic text-[10px] block pl-1">No warnings logged yet.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic Prefills Suggested responses */}
              <div className="glass-card space-y-3">
                <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Suggested Responses</span>
                </h4>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {session.follow_up_questions_json.length > 0 ? (
                    session.follow_up_questions_json.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSuggestionClick(q)}
                        className="w-full text-left p-2.5 bg-slate-900/60 hover:bg-slate-800/80 border border-white/5 rounded-xl text-[10px] text-slate-300 transition-all flex items-center justify-between group cursor-pointer"
                      >
                        <span className="pr-2 leading-relaxed">{q}</span>
                        <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                      </button>
                    ))
                  ) : (
                    <span className="text-slate-500 italic text-[10px] block pl-1">Suggested responses will update shortly.</span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
