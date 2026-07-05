import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserCheck, UserX, FileText, ClipboardList, AlertTriangle } from 'lucide-react';

interface AuditLog {
  id: number;
  user_id: number | null;
  action: string;
  target_table: string | null;
  target_id: number | null;
  timestamp: string;
  details: string;
}

interface AdoptionRequest {
  id: number;
  animal_id: number;
  adopter_id: number;
  status: string;
  compatibility_score: number;
  matching_rationale: string;
  created_at: string;
}

interface FollowUpAlert {
  id: number;
  adopter_name: string;
  animal_name: string;
  follow_up_period: string;
  survey_feedback: string;
  risk_level: string;
  suggested_action: string;
}

export const AdminLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [adoptions, setAdoptions] = useState<AdoptionRequest[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [expandedAdoptionId, setExpandedAdoptionId] = useState<number | null>(null);
  const [expandedSessions, setExpandedSessions] = useState<Record<number, any>>({});
  const [fetchingSessionId, setFetchingSessionId] = useState<number | null>(null);

  // Home Verification Form states
  const [checklist, setChecklist] = useState({
    secure_fencing: true,
    no_hazardous_materials: true,
    adequate_shelter: true,
    landlord_approved: true
  });
  const [volunteerNotes, setVolunteerNotes] = useState('');
  const [recommendation, setRecommendation] = useState('Approve');
  const [isSubmittingVerif, setIsSubmittingVerif] = useState(false);

  const toggleExpand = async (adoptionId: number) => {
    if (expandedAdoptionId === adoptionId) {
      setExpandedAdoptionId(null);
      return;
    }
    setExpandedAdoptionId(adoptionId);
    
    // Only fetch if not already fetched
    if (!expandedSessions[adoptionId]) {
      setFetchingSessionId(adoptionId);
      try {
        const response = await fetch(`http://localhost:8000/api/v1/adoptions/${adoptionId}/counseling`);
        if (response.ok) {
          const sessionData = await response.json();
          setExpandedSessions(prev => ({ ...prev, [adoptionId]: sessionData }));
        }
      } catch (err) {
        console.error("Error fetching expanded session details:", err);
      } finally {
        setFetchingSessionId(null);
      }
    }
  };

  const submitVerification = async (adoptionId: number) => {
    setIsSubmittingVerif(true);
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:8000/api/v1/adoptions/${adoptionId}/verification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          checklist_json: checklist,
          volunteer_notes: volunteerNotes,
          recommendation: recommendation
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit home inspection report');
      }

      setVolunteerNotes('');
      setChecklist({
        secure_fencing: true,
        no_hazardous_materials: true,
        adequate_shelter: true,
        landlord_approved: true
      });
      setRecommendation('Approve');
      setExpandedAdoptionId(null);
      
      fetchData();
    } catch (err: any) {
      alert("Verification submission failure: " + err.message);
    } finally {
      setIsSubmittingVerif(false);
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('token');
    try {
      // 1. Fetch Audit Logs
      try {
        const logsResp = await fetch('http://localhost:8000/api/v1/analytics/audit', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (logsResp.ok) {
          const logsData = await logsResp.json();
          setLogs(logsData);
        } else {
          console.warn('Could not load audit logs:', logsResp.statusText);
        }
      } catch (err) {
        console.error('Error loading audit logs:', err);
      }

      // 2. Fetch Adoptions needing review
      const adoptionsResp = await fetch('http://localhost:8000/api/v1/adoptions/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const adoptionsData = await adoptionsResp.json();
      const pendingReview = adoptionsData.filter((a: any) => 
        ['counselor_review', 'verification_pending', 'interview_ongoing'].includes(a.status)
      );
      setAdoptions(pendingReview);

      // 3. Fetch Follow-up alerts
      const followUpResp = await fetch('http://localhost:8000/api/v1/adoptions/follow-up-alerts');
      const followUpData = await followUpResp.json();
      setFollowUps(followUpData);
    } catch (err: any) {
      setError(err.message || 'Error pulling administrative profiles');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproval = async (id: number, approve: boolean) => {
    const token = localStorage.getItem('token');
    const endpoint = approve ? 'approve' : 'reject';
    
    try {
      const response = await fetch(`http://localhost:8000/api/v1/adoptions/${id}/${endpoint}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to submit administrative decision');
      }

      fetchData();
    } catch (err: any) {
      alert("Decision failure: " + err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin & Human Controls</h1>
        <p className="text-slate-400 text-xs mt-0.5 font-medium">Verify pending counselor approvals, review human-in-the-loop decisions, and trace secure database audit logs.</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-300 text-xs">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Decisions & Alerts */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Decisions Queue */}
            <div className="glass-card space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-indigo-400" />
                <span>Human Approval Decisions Queue</span>
              </h2>
              <p className="text-[10px] text-slate-500">
                Security Protocol: Critical adoption state modifications require counselor or supervisor audit signatures before database updates are committed.
              </p>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {adoptions.length > 0 ? (
                  adoptions.map((a) => (
                    <div key={a.id} className="p-4 bg-slate-950/40 rounded-xl border border-white/5 space-y-3 transition-all hover:border-white/10">
                      <div 
                        onClick={() => toggleExpand(a.id)}
                        className="flex justify-between items-center text-xs cursor-pointer select-none"
                      >
                        <div>
                          <p className="font-semibold text-slate-200 hover:text-indigo-400 transition-colors">Adoption ID: #{a.id} <span className="text-[9px] text-slate-500 font-normal ml-1">(Click to toggle info)</span></p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Animal ID: {a.animal_id} • Score: {a.compatibility_score || 'N/A'}%</p>
                        </div>
                        <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] rounded font-bold uppercase">
                          {a.status.replace('_', ' ')}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-normal italic">
                        "{a.matching_rationale || 'Awaiting initial counselor assessment.'}"
                      </p>

                      {expandedAdoptionId === a.id && (
                        <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-white/5 space-y-4 text-xs">
                          <div className="border-b border-white/5 pb-2">
                            <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Counselor Evaluation Report</h4>
                          </div>
                          
                          {fetchingSessionId === a.id ? (
                            <div className="flex items-center justify-center py-4">
                              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          ) : expandedSessions[a.id] ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <p className="text-[9px] text-slate-500 font-bold uppercase">Suitability Grade</p>
                                  <p className="text-sm font-extrabold text-emerald-400">{expandedSessions[a.id].suitability_score}%</p>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[9px] text-slate-500 font-bold uppercase">Adopter Risk Score</p>
                                  <p className="text-sm font-extrabold text-rose-400">{expandedSessions[a.id].risk_score}%</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-3">
                                <div>
                                  <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider mb-1">Strengths</p>
                                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                                    {expandedSessions[a.id].strengths_json.map((s: string, idx: number) => (
                                      <li key={idx}>{s}</li>
                                    ))}
                                    {expandedSessions[a.id].strengths_json.length === 0 && <span className="text-slate-500 italic">None logged</span>}
                                  </ul>
                                </div>
                                <div>
                                  <p className="text-[9px] text-rose-400 font-bold uppercase tracking-wider mb-1">Weaknesses</p>
                                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                                    {expandedSessions[a.id].weaknesses_json.map((w: string, idx: number) => (
                                      <li key={idx}>{w}</li>
                                    ))}
                                    {expandedSessions[a.id].weaknesses_json.length === 0 && <span className="text-slate-500 italic">None logged</span>}
                                  </ul>
                                </div>
                              </div>

                              <div className="border-t border-white/5 pt-3 space-y-2">
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Counseling Transcripts</p>
                                <div className="max-h-[120px] overflow-y-auto bg-slate-950 p-2.5 rounded-lg border border-white/5 space-y-2 font-mono text-[10px] leading-relaxed">
                                  {expandedSessions[a.id].messages_json.map((m: any, idx: number) => (
                                    <div key={idx} className="space-y-0.5">
                                      <span className={`font-bold ${m.sender === 'user' ? 'text-indigo-400' : 'text-purple-400'}`}>
                                        {m.sender === 'user' ? 'Adopter' : 'AI Counselor'}:
                                      </span>
                                      <span className="text-slate-300 ml-1">"{m.text}"</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {a.status === 'verification_pending' && (
                                <div className="border-t border-accent-indigo/20 pt-3 space-y-3">
                                  <p className="text-[9px] text-indigo-300 font-bold uppercase tracking-wider">Submit Home Verification Report</p>
                                  <div className="space-y-2.5 bg-slate-950/60 p-3 rounded-lg border border-indigo-500/10">
                                    <div className="grid grid-cols-2 gap-2.5 text-[11px] font-medium text-slate-300">
                                      <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={checklist.secure_fencing}
                                          onChange={(e) => setChecklist(prev => ({ ...prev, secure_fencing: e.target.checked }))}
                                          className="accent-indigo-500 rounded border-white/10 bg-slate-900"
                                        />
                                        <span>Secure Fencing</span>
                                      </label>
                                      <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={checklist.no_hazardous_materials}
                                          onChange={(e) => setChecklist(prev => ({ ...prev, no_hazardous_materials: e.target.checked }))}
                                          className="accent-indigo-500 rounded border-white/10 bg-slate-900"
                                        />
                                        <span>Hazard-Free Zones</span>
                                      </label>
                                      <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={checklist.adequate_shelter}
                                          onChange={(e) => setChecklist(prev => ({ ...prev, adequate_shelter: e.target.checked }))}
                                          className="accent-indigo-500 rounded border-white/10 bg-slate-900"
                                        />
                                        <span>Adequate Shelter</span>
                                      </label>
                                      <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={checklist.landlord_approved}
                                          onChange={(e) => setChecklist(prev => ({ ...prev, landlord_approved: e.target.checked }))}
                                          className="accent-indigo-500 rounded border-white/10 bg-slate-900"
                                        />
                                        <span>Landlord Permission</span>
                                      </label>
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[9px] text-slate-500 font-bold uppercase">Inspector Notes</label>
                                      <textarea
                                        value={volunteerNotes}
                                        onChange={(e) => setVolunteerNotes(e.target.value)}
                                        placeholder="Summarize home conditions, yard security, landlord checks, etc."
                                        rows={2}
                                        className="w-full bg-slate-900 border border-white/5 rounded-lg px-3 py-1.5 text-[11px] focus:border-accent-indigo outline-none text-slate-100 placeholder:text-slate-600"
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[9px] text-slate-500 font-bold uppercase">Audit Recommendation</label>
                                      <select
                                        value={recommendation}
                                        onChange={(e) => setRecommendation(e.target.value)}
                                        className="w-full bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
                                      >
                                        <option value="Approve">Approve Inspection</option>
                                        <option value="Reject">Reject (Safety Hazard)</option>
                                        <option value="Need Clarification">Need Clarification</option>
                                      </select>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => submitVerification(a.id)}
                                      disabled={isSubmittingVerif}
                                      className="w-full py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:from-indigo-500 hover:to-indigo-400 transition-all cursor-pointer"
                                    >
                                      {isSubmittingVerif ? 'Submitting Report...' : 'Submit Inspection Report'}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {a.status === 'counselor_review' && (
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[11px] leading-relaxed">
                                  🏡 <strong>Home Verification Completed!</strong> Verification was successful. Ready for human-in-the-loop supervisor approval or rejection.
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-500 italic">No counseling logs found for this session.</div>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproval(a.id, true)}
                          disabled={a.status === 'verification_pending'}
                          title={a.status === 'verification_pending' ? "Please complete home verification checklist first" : ""}
                          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            a.status === 'verification_pending' 
                              ? 'bg-slate-800 text-slate-500 border border-white/5 opacity-50 cursor-not-allowed'
                              : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleApproval(a.id, false)}
                          className="flex-1 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center border border-white/5 rounded-xl text-slate-500 space-y-1 text-xs">
                    <ShieldCheck className="w-8 h-8 mx-auto text-slate-600" />
                    <p className="font-semibold">Review Queue Empty</p>
                    <p className="text-[10px] max-w-[240px] mx-auto text-slate-600">No applications currently require supervisor verification signatures.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Post-Adoption Monitoring Alerts */}
            <div className="glass-card space-y-4 border-rose-500/10 bg-rose-500/5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Post-Adoption Monitoring Alerts</span>
              </h2>
              <p className="text-[10px] text-slate-500">
                AI Agent evaluates automatic checkup surveys at 3d/1w/1m intervals. Risk flags are escalated for immediate human-in-the-loop review.
              </p>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {followUps.map((f) => (
                  <div key={f.id} className="p-3.5 bg-slate-950/80 rounded-xl border border-white/5 space-y-2 text-xs">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-slate-200">{f.adopter_name} ({f.animal_name})</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] tracking-wider uppercase font-extrabold ${
                        f.risk_level === 'High' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {f.risk_level} Risk
                      </span>
                    </div>

                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      <span className="font-bold text-slate-500">{f.follow_up_period}:</span> "{f.survey_feedback}"
                    </p>

                    <div className="p-2 bg-slate-900 rounded-lg border border-white/5 text-[10px] text-indigo-300">
                      <span className="font-bold text-slate-500">AI Suggested Action:</span> {f.suggested_action}
                    </div>

                    <button
                      onClick={() => {
                        alert(`Action logged: Counselor Emma Watson has scheduled immediate outreach for ${f.adopter_name}.`);
                        setFollowUps(prev => prev.filter(item => item.id !== f.id));
                      }}
                      className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 border border-white/5 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                    >
                      Acknowledge & Schedule Contact
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Audit Logs */}
          <div className="lg:col-span-6 glass-card space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Full Audit Logs</span>
            </h2>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-950/60 border border-white/5 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-slate-500 uppercase tracking-widest">{log.action}</span>
                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-200 text-[11px] leading-relaxed">{log.details}</p>
                  {log.user_id && (
                    <p className="text-[9px] text-slate-500 font-bold">Initiating User ID: {log.user_id}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
