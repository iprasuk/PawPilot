import React, { useState } from 'react';
import { FileWarning, Sparkles, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AgentLog {
  agent: string;
  status: string;
  log: string;
  data?: any;
}

export const Reporting: React.FC = () => {
  const [reporterName, setReporterName] = useState('');
  const [contact, setContact] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [urgency, setUrgency] = useState('Medium');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  // AI Pipeline Logs State
  const [wsLogs, setWsLogs] = useState<AgentLog[]>([]);
  
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptText, setTranscriptText] = useState('');

  const handleSimulateCall = async () => {
    setIsTranscribing(true);
    setTranscriptText("");
    
    try {
      const response = await fetch('http://localhost:8000/api/v1/reports/transcribe-call', {
        method: 'POST'
      });
      const data = await response.json();
      
      let currentText = "";
      const words = data.transcript.split(" ");
      let wordIdx = 0;
      
      const interval = setInterval(() => {
        if (wordIdx < words.length) {
          currentText += words[wordIdx] + " ";
          setTranscriptText(currentText);
          wordIdx += 1;
        } else {
          clearInterval(interval);
          setIsTranscribing(false);
          setReporterName(data.auto_fields.reporter_name);
          setContact(data.auto_fields.contact);
          setDescription(data.auto_fields.description);
          setUrgency(data.auto_fields.urgency);
          setPhotoUrl(data.auto_fields.photo_url);
        }
      }, 80);
    } catch (err) {
      console.error(err);
      setIsTranscribing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);
    setWsLogs([]);

    // Mock geolocation coordinates (simulate a real report coordinates)
    const randomLat = 12.97 + (Math.random() - 0.5) * 0.05;
    const randomLng = 77.59 + (Math.random() - 0.5) * 0.05;

    try {
      const response = await fetch('http://localhost:8000/api/v1/reports/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reporter_name: reporterName,
          contact,
          description,
          photo_url: photoUrl || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=300",
          urgency,
          location_lat: randomLat,
          location_lng: randomLng
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit incident report');
      }

      const reportData = await response.json();
      setSuccess(true);
      
      // Connect to WebSocket using local server reference
      const ws = new WebSocket(`ws://localhost:8000/api/v1/reports/ws/orchestrator/${reportData.id}`);
      
      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        setWsLogs((prev) => {
          const existingIdx = prev.findIndex((l) => l.agent === msg.agent);
          if (existingIdx > -1) {
            const updated = [...prev];
            updated[existingIdx] = msg;
            return updated;
          }
          return [...prev, msg];
        });
      };

      ws.onclose = () => {
        setIsLoading(false);
      };

      ws.onerror = (err) => {
        console.error("WS connection error:", err);
        setIsLoading(false);
      };
      
      // Clear form
      setReporterName('');
      setContact('');
      setDescription('');
      setPhotoUrl('');
    } catch (err: any) {
      setError(err.message || 'Could not communicate with report dispatch service');
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Report Animal Incident</h1>
        <p className="text-slate-400 text-xs mt-0.5">Submit details of an animal in distress. PawPilot agents will instantly triage and dispatch.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form & Transcribe */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Audio Transcribe card */}
          <div className="glass-card space-y-3 bg-slate-900/60 border-accent-indigo/20">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <span>🎙️ Emergency Hotline simulator</span>
            </h2>
            <p className="text-[10px] text-slate-500">
              Simulate an incoming observer voice call. PawPilot transcribes and auto-fills fields.
            </p>
            
            {isTranscribing && (
              <div className="bg-slate-950/80 p-3 rounded-xl border border-white/5 space-y-2">
                {/* Simulated Audio Waveform */}
                <div className="flex justify-between items-center gap-1.5 h-6 px-4">
                  {[...Array(12)].map((_, i) => (
                    <div 
                      key={i} 
                      className="bg-indigo-400 w-1 rounded animate-pulse" 
                      style={{ 
                        height: `${Math.random() * 20 + 4}px`,
                        animationDelay: `${i * 100}ms`,
                        animationDuration: '500ms'
                      }}
                    ></div>
                  ))}
                </div>
                <p className="font-mono text-[10px] text-indigo-300 select-all max-h-[80px] overflow-y-auto leading-normal">
                  {transcriptText}
                </p>
              </div>
            )}
            
            <button
              type="button"
              onClick={handleSimulateCall}
              disabled={isTranscribing}
              className="w-full py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/25 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
            >
              {isTranscribing ? "Transcribing Hotline Audio..." : "Simulate Emergency Call"}
            </button>
          </div>

          {/* Form Panel */}
          <div className="glass-card space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Incident Form</h2>
            {error && (
              <div className="p-3 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-400 text-xs">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-emerald-400 text-xs text-center font-bold">
                Incident reported. Streaming multi-agent pipeline logs below...
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Reporter Name</label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full glass-input text-xs py-2.5"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Reporter Contact (Phone / Email)</label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full glass-input text-xs py-2.5"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Detailed Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the animal, injuries, precise local landmarks, etc."
                  rows={4}
                  className="w-full glass-input text-xs py-2"
                  required
                ></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Photo URL (Optional)</label>
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="e.g. https://images.unsplash.com/photo-..."
                  className="w-full glass-input text-xs py-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Visual Assessment Urgency Level</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  className="w-full glass-input text-xs py-2.5"
                >
                  <option value="Low">Low (Nominal wellness check)</option>
                  <option value="Medium">Medium (Stray animal, minor scrapes)</option>
                  <option value="High">High (Severe trauma, stuck or trapped)</option>
                  <option value="Critical">Critical (Immediate danger of loss of life)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-bold text-xs hover:from-indigo-500 hover:to-indigo-400 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isLoading ? 'Processing Async Pipeline...' : 'Submit Report'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: AI Orchestration WebSocket Panel */}
        <div className="lg:col-span-7 glass-card flex flex-col h-[525px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>AI Multi-Agent Pipeline (Live WebSocket stream)</span>
            </h2>
            {isLoading && (
              <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">
                Agents Executing...
              </span>
            )}
          </div>

          <div className="flex-1 rounded-xl bg-slate-950/80 border border-white/5 p-4 overflow-y-auto space-y-4 text-xs font-mono text-slate-300">
            {wsLogs.length === 0 && !isLoading && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-slate-500 font-sans">
                <FileWarning className="w-10 h-10 text-slate-600" />
                <p className="font-semibold text-sm">Awaiting Incident Submission</p>
                <p className="text-[10px] max-w-[280px]">Submit the form. PawPilot will trigger the multi-agent orchestration layer to analyze, triage, and dispatch via WebSockets.</p>
              </div>
            )}

            {wsLogs.length === 0 && isLoading && (
              <div className="space-y-4 animate-pulse font-sans">
                <div className="space-y-2">
                  <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                  <div className="h-12 bg-slate-900 rounded"></div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <AnimatePresence>
                {wsLogs.map((log) => {
                  const isComplete = log.status === 'complete';
                  const isError = log.status === 'error';
                  const isProcessing = log.status === 'processing';
                  
                  return (
                    <motion.div
                      key={log.agent}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`p-3.5 rounded-xl border space-y-2 transition-all ${
                        isComplete ? 'bg-emerald-500/5 border-emerald-500/10' :
                        isError ? 'bg-rose-500/5 border-rose-500/10' :
                        'bg-indigo-500/5 border-indigo-500/10'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px] font-bold">
                        <div className="flex items-center gap-1.5">
                          {isComplete && <span className="text-emerald-400">✓</span>}
                          {isError && <span className="text-rose-400">✗</span>}
                          {isProcessing && (
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping inline-block mr-1"></span>
                          )}
                          <span className={isComplete ? 'text-emerald-400 font-sans' : isProcessing ? 'text-indigo-300 font-sans' : 'text-slate-400 font-sans'}>
                            {log.agent}
                          </span>
                        </div>
                        <span className={`text-[8px] uppercase tracking-wider font-sans px-2 py-0.5 rounded ${
                          isComplete ? 'bg-emerald-500/10 text-emerald-400' : isProcessing ? 'bg-indigo-500/10 text-indigo-400 animate-pulse' : 'text-slate-500 bg-slate-800'
                        }`}>
                          {log.status}
                        </span>
                      </div>

                      <p className="text-slate-200 text-[11px] font-sans leading-relaxed select-all">
                        {log.log}
                      </p>

                      {isComplete && log.data && (
                        <details className="text-[10px] text-slate-500 cursor-pointer pt-1 border-t border-white/5">
                          <summary className="hover:text-slate-400 font-sans outline-none select-none">Show Raw Output Telemetry</summary>
                          <pre className="bg-slate-950/80 p-2.5 rounded-lg border border-white/5 text-[9px] text-indigo-400 overflow-x-auto font-mono mt-1 max-h-[150px] leading-snug">
                            {JSON.stringify(log.data, null, 2)}
                          </pre>
                        </details>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
