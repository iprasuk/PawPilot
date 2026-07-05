import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShieldCheck } from 'lucide-react';

interface Animal {
  id: number;
  name: string;
  type: string;
  breed: string;
  breed_confidence: number;
  age: string;
  color: string;
  weight: string;
  health_estimate: string;
  visible_injuries: string;
  status: string;
  story: string;
  temperament: string;
  compatibility_children: string;
  compatibility_cats: string;
  compatibility_dogs: string;
  apartment_suitability: string;
  special_needs: string;
  image_url: string;
  created_at: string;
}

export const Animals: React.FC = () => {
  const navigate = useNavigate();
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  
  // Matcher Profile State
  const [houseType, setHouseType] = useState('Apartment');
  const [hasKids, setHasKids] = useState('No');
  const [hasPets, setHasPets] = useState('No');
  
  const [matchingScores, setMatchingScores] = useState<any[]>([]);
  const [isMatching, setIsMatching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnimals = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/animals/');
      const data = await response.json();
      setAnimals(data);
      if (data.length > 0) {
        setSelectedAnimal(data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimals();
  }, []);

  const runMatchingAgent = async () => {
    setIsMatching(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/animals/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          house_type: houseType,
          children: hasKids,
          existing_pets: hasPets
        })
      });
      const data = await response.json();
      setMatchingScores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMatching(false);
    }
  };

  const startAdoption = async (animalId: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please log in to apply for adoption");
      navigate('/login');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:8000/api/v1/adoptions/', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ animal_id: animalId })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create adoption application');
      }
      
      const adoptionData = await response.json();
      localStorage.setItem('active_adoption_id', adoptionData.id.toString());
      navigate('/counseling');
    } catch (err) {
      alert("Error initiating adoption: " + err);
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Animals Registry & Matcher</h1>
        <p className="text-slate-400 text-xs mt-0.5 font-medium">Browse NGO residents, view medical treatment logs, and calculate adopter compatibility.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">NGO Residents</h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {animals.map((a) => {
              const matchedScore = matchingScores.find(s => s.animal_id === a.id);
              return (
                <div 
                  key={a.id} 
                  onClick={() => setSelectedAnimal(a)}
                  className={`p-4 rounded-2xl cursor-pointer border transition-all ${
                    selectedAnimal?.id === a.id 
                      ? 'bg-slate-900/80 border-accent-indigo' 
                      : 'bg-slate-900/30 border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex gap-4">
                    <img 
                      src={a.image_url} 
                      alt={a.name} 
                      className="w-14 h-14 rounded-xl object-cover border border-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h3 className="font-extrabold text-sm text-slate-200 truncate">{a.name}</h3>
                        <span className={`px-2 py-0.5 rounded-[4px] text-[8px] font-extrabold uppercase tracking-widest ${
                          a.status === 'available' ? 'bg-emerald-500/10 text-emerald-400' :
                          a.status === 'rehabilitating' ? 'bg-indigo-500/10 text-indigo-400' :
                          'bg-slate-800 text-slate-500'
                        }`}>
                          {a.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{a.breed} • {a.age}</p>
                      
                      {matchedScore && (
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className="text-[10px] text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded">
                            Match: {matchedScore.score}%
                          </span>
                          <span className="text-[9px] text-slate-500 truncate max-w-[120px]">
                            {matchedScore.rationale}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail Pane & Real-time AI Matcher */}
        <div className="lg:col-span-8 space-y-6">
          {selectedAnimal && (
            <div className="glass-card space-y-6">
              {/* Profile Main Banner */}
              <div className="flex flex-col sm:flex-row gap-6 border-b border-white/5 pb-6">
                <img 
                  src={selectedAnimal.image_url} 
                  alt={selectedAnimal.name} 
                  className="w-full sm:w-48 h-48 rounded-2xl object-cover border border-white/5 shadow-lg"
                />
                <div className="flex-1 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-extrabold text-white">{selectedAnimal.name}</h2>
                      <p className="text-xs text-slate-400">{selectedAnimal.breed} ({Math.round(selectedAnimal.breed_confidence * 100)}% Match Breed confidence)</p>
                    </div>
                    {selectedAnimal.status === 'available' && (
                      <button 
                        onClick={() => startAdoption(selectedAnimal.id)}
                        className="glass-button-primary text-xs py-2 px-4 flex items-center gap-1.5"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Adopt Me</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 text-center">
                      <p className="text-[8px] text-slate-500">Age</p>
                      <p className="text-slate-200 mt-0.5">{selectedAnimal.age}</p>
                    </div>
                    <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 text-center">
                      <p className="text-[8px] text-slate-500">Color</p>
                      <p className="text-slate-200 mt-0.5">{selectedAnimal.color}</p>
                    </div>
                    <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 text-center">
                      <p className="text-[8px] text-slate-500">Weight</p>
                      <p className="text-slate-200 mt-0.5">{selectedAnimal.weight}</p>
                    </div>
                    <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 text-center">
                      <p className="text-[8px] text-slate-500">Health</p>
                      <p className="text-slate-200 mt-0.5 truncate">{selectedAnimal.health_estimate}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {selectedAnimal.temperament.split(',').map((t, idx) => (
                      <span key={idx} className="text-[10px] font-semibold bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Story */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Rescue Story</h3>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/30 p-4 rounded-xl border border-white/5">
                  {selectedAnimal.story}
                </p>
              </div>

              {/* Compatibility Timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Compatibility Metrics</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400">Apartment Suitable</span>
                      <span className="font-bold text-slate-200">{selectedAnimal.apartment_suitability}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400">Friendly with Kids</span>
                      <span className="font-bold text-slate-200">{selectedAnimal.compatibility_children}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400">Friendly with Dogs</span>
                      <span className="font-bold text-slate-200">{selectedAnimal.compatibility_dogs}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-slate-400">Friendly with Cats</span>
                      <span className="font-bold text-slate-200">{selectedAnimal.compatibility_cats}</span>
                    </div>
                  </div>
                </div>
                
                {/* Medical Schedule */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Immunization & Treatment</h3>
                  <div className="space-y-2.5">
                    <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex gap-3 text-xs">
                      <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg h-fit">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">DHPP Booster Vaccine</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Administered 10 days ago. Booster in 340 days.</p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex gap-3 text-xs">
                      <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg h-fit">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">Broad-Spectrum Deworming</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Administered 10 days ago. Next dose in 70 days.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Matching Agent Interactive Calculator */}
          <div className="glass-card space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              AI Matching Agent Simulator
            </h3>
            <p className="text-[10px] text-slate-500">
              Input adopter housing and household profile. The Matching Agent evaluates resident animals, returning scores.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">House Type</label>
                <select
                  value={houseType}
                  onChange={(e) => setHouseType(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="Apartment">Apartment (No Yard)</option>
                  <option value="House">Independent House</option>
                  <option value="Villa">Villa with Fenced Yard</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Young Kids</label>
                <select
                  value={hasKids}
                  onChange={(e) => setHasKids(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="No">No Children</option>
                  <option value="Yes">Yes (Under 10 years)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Other Pets</label>
                <select
                  value={hasPets}
                  onChange={(e) => setHasPets(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="No">No other pets</option>
                  <option value="Yes">Yes (Dogs or Cats)</option>
                </select>
              </div>
            </div>

            <button 
              onClick={runMatchingAgent}
              disabled={isMatching}
              className="glass-button bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/25 border-indigo-500/20 text-xs w-full py-2.5"
            >
              {isMatching ? 'Matching Engine Running...' : 'Execute AI Matching Agent'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
