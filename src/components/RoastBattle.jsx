import { useState } from "react";

const STYLES = {
  professor: { label: "🧑‍🏫 PROFESSOR", tag: "LOW", tagColor: "text-blue-400", border: "border-blue-600", activeBg: "bg-gradient-to-br from-blue-600 to-blue-400", activeText: "text-white font-black drop-shadow-md" },
  senior: { label: "🧑‍💻 SENIOR DEV", tag: "MEDIUM", tagColor: "text-amber-400", border: "border-amber-600", activeBg: "bg-gradient-to-br from-amber-600 to-amber-400", activeText: "text-white font-black drop-shadow-md" },
  savage: { label: "🔥 SAVAGE", tag: "CRITICAL", tagColor: "text-red-400", border: "border-red-600", activeBg: "bg-gradient-to-br from-red-600 to-red-400", activeText: "text-white font-black drop-shadow-md" },
  techbro: { label: "🤖 TECH BRO", tag: "DISRUPTIVE", tagColor: "text-purple-400", border: "border-purple-600", activeBg: "bg-gradient-to-br from-purple-600 to-purple-400", activeText: "text-white font-black drop-shadow-md" },
  boomer: { label: "👴 BOOMER", tag: "OLD SCHOOL", tagColor: "text-gray-400", border: "border-gray-600", activeBg: "bg-gradient-to-br from-gray-600 to-gray-400", activeText: "text-white font-black drop-shadow-md" },
  investor: { label: "🎓 INVESTOR", tag: "BUSINESS", tagColor: "text-green-400", border: "border-green-600", activeBg: "bg-gradient-to-br from-green-600 to-green-400", activeText: "text-white font-black drop-shadow-md" },
  sleepy: { label: "😴 SLEEPY", tag: "MEH", tagColor: "text-indigo-400", border: "border-indigo-600", activeBg: "bg-gradient-to-br from-indigo-600 to-indigo-400", activeText: "text-white font-black drop-shadow-md" },
};

function Spinner() {
  return (
    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function Bar({ value, color }) {
  return (
    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${Math.min(value * 10, 100)}%` }} />
    </div>
  );
}

export default function RoastBattle() {
  const [projectA, setProjectA] = useState("");
  const [projectB, setProjectB] = useState("");
  const [style, setStyle] = useState("savage");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleBattle = async () => {
    if (!projectA.trim() || !projectB.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_URL}/api/battle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectA, projectB, style }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(`BATTLE_FAILED: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 font-sans text-gray-100 relative z-10">
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-8 animate-slide-up">
          <p className="text-xs text-gray-400 mb-1 select-none font-mono">$ ./roast-battle --no-mercy</p>
          <h1 className="text-5xl font-black tracking-tight mb-1" style={{
            background: 'linear-gradient(135deg, #FFFFFF 0%, #FFD700 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 30px rgba(255, 215, 0, 0.6), 0 0 60px rgba(255, 215, 0, 0.3)'
          }}>
            <span style={{ WebkitTextFillColor: 'initial' }}>⚔️</span> ROAST_BATTLE
          </h1>
          <p className="text-xs text-gray-400 mt-1">Project showdown • v2.0.0 • only one survives</p>
        </div>

        {!result ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="animate-fade-in">
                <p className="text-xs text-neon-cyan uppercase tracking-widest mb-2 font-black">PROJECT_A</p>
                <div className="glass-cyan card-3d rounded-2xl shadow-3d border-2 border-neon-cyan/30 overflow-hidden">
                  <textarea
                    value={projectA}
                    onChange={(e) => setProjectA(e.target.value)}
                    placeholder="// describe project A..."
                    rows={6}
                    className="w-full bg-black/50 border-0 p-5 text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:bg-black/70 transition-all shadow-inner font-mono text-sm block"
                  />
                </div>
              </div>
              <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                <p className="text-xs text-neon-pink uppercase tracking-widest mb-2 font-black">PROJECT_B</p>
                <div className="glass-pink card-3d rounded-2xl shadow-3d border-2 border-neon-pink/30 overflow-hidden">
                  <textarea
                    value={projectB}
                    onChange={(e) => setProjectB(e.target.value)}
                    placeholder="// describe project B..."
                    rows={6}
                    className="w-full bg-black/50 border-0 p-5 text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:bg-black/70 transition-all shadow-inner font-mono text-sm block"
                  />
                </div>
              </div>
            </div>

            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <p className="text-xs text-neon-purple uppercase tracking-widest mb-3 font-black">JUDGE_STYLE</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(STYLES).map(([key, s]) => (
                  <button
                    key={key}
                    onClick={() => setStyle(key)}
                    className={`group relative py-3 px-3 rounded-xl font-bold text-xs transition-all duration-300 card-3d overflow-hidden ${
                      style === key ? `${s.activeBg} ${s.activeText} shadow-3d-hover border-2 border-white/30` : `glass glass-hover ${s.border} border-2`
                    }`}
                  >
                    {style === key && (
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                    )}
                    <div className="relative z-10">{s.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBattle}
              disabled={loading || !projectA.trim() || !projectB.trim()}
              className={`w-full py-5 rounded-2xl font-black text-lg tracking-widest transition-all duration-300 relative overflow-hidden group animate-fade-in ${
                loading || !projectA.trim() || !projectB.trim()
                  ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed border-2 border-gray-700'
                  : 'bg-gradient-to-r from-neon-purple via-neon-pink to-neon-orange text-white shadow-neon-purple hover:shadow-neon-orange card-3d border-2 border-neon-purple/50 animate-pulse-glow'
              }`}
              style={{ animationDelay: '0.3s' }}
            >
              {!loading && projectA.trim() && projectB.trim() && (
                <div className="absolute inset-0 bg-shimmer-gradient animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
              )}
              <span className="relative z-10">
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <Spinner />
                    <span className="bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
                      JUDGING_BATTLE...
                    </span>
                  </span>
                ) : (
                  <span className="drop-shadow-[0_0_15px_rgba(138,43,226,0.8)] font-mono">⚔️ START_BATTLE</span>
                )}
              </span>
            </button>

            {error && (
              <div className="glass border-2 border-neon-pink/50 rounded-2xl p-4 text-neon-pink text-xs animate-slide-up shadow-neon-pink">
                <div className="flex items-start gap-2">
                  <span className="text-lg">⚠</span>
                  <span>{error}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Winner Banner with vibrant neon */}
            <div className="glass card-3d rounded-2xl p-8 text-center relative overflow-hidden border-2 border-neon-yellow/50 shadow-3d animate-slide-up" style={{
              boxShadow: '0 0 40px rgba(255, 215, 0, 0.4), 0 20px 60px rgba(0, 0, 0, 0.5)'
            }}>
              <div className="absolute inset-0 bg-gradient-to-br from-neon-yellow/10 via-neon-orange/10 to-neon-pink/10 animate-pulse-glow"></div>
              <div className="relative z-10">
                <div className="text-7xl mb-4 animate-float drop-shadow-[0_0_30px_rgba(255,215,0,0.8)]">🏆</div>
                <h2 className="text-3xl font-black mb-3" style={{
                  background: 'linear-gradient(135deg, #FFD700, #FF4500)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 30px rgba(255, 215, 0, 0.5)'
                }}>
                  PROJECT {result.winner} WINS!
                </h2>
                <p className="text-white font-medium text-lg">{result.winner_reason}</p>
              </div>
            </div>

            {/* Battle Summary */}
            <div className="glass-purple card-3d rounded-2xl p-6 border-2 border-neon-purple/30 shadow-neon-purple animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <p className="text-xs text-neon-purple uppercase tracking-widest mb-3 font-black">BATTLE_SUMMARY</p>
              <p className="text-sm text-gray-200 leading-relaxed">{result.battle_summary}</p>
            </div>

            {/* Side by Side Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Project A */}
              <div className={`space-y-3 animate-slide-up ${result.winner === 'A' ? 'ring-4 ring-neon-yellow/60 rounded-2xl p-2 shadow-neon-yellow' : ''}`} style={{ animationDelay: '0.2s' }}>
                <div className="glass-cyan card-3d rounded-2xl p-6 border-2 border-neon-cyan/40 shadow-neon-cyan">
                  <p className="text-xs text-neon-cyan uppercase tracking-widest mb-3 font-black">PROJECT_A</p>
                  <p className="text-6xl font-black text-neon-cyan mb-3 drop-shadow-[0_0_20px_rgba(0,255,255,0.8)]">{result.projectA.roast_score}</p>
                  <p className="text-sm text-gray-200 italic font-medium">"{result.projectA.roast}"</p>
                </div>

                <div className="glass card-3d rounded-2xl p-5 border-2 border-neon-cyan/20">
                  <p className="text-xs text-neon-cyan uppercase tracking-widest mb-4 font-black">METRICS</p>
                  {[
                    { key: "innovation", label: "innovation", from: "from-neon-cyan", to: "to-neon-purple" },
                    { key: "feasibility", label: "feasibility", from: "from-neon-green", to: "to-neon-cyan" },
                    { key: "technical", label: "technical", from: "from-neon-orange", to: "to-neon-pink" },
                  ].map(({ key, label, from, to }) => (
                    <div key={key} className="mb-4 last:mb-0">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-gray-300 font-bold uppercase">{label}</span>
                        <span className="text-white font-black">{result.projectA[key]}/10</span>
                      </div>
                      <div className="h-3 bg-black/50 rounded-full overflow-hidden border-2 border-neon-cyan/20">
                        <div className={`h-full bg-gradient-to-r ${from} ${to} transition-all duration-1000`} style={{ width: `${result.projectA[key] * 10}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="glass card-3d rounded-2xl p-5 border-2 border-neon-cyan/20">
                  <p className="text-xs text-neon-green uppercase tracking-widest mb-3 font-black">STRENGTHS</p>
                  {result.projectA.strengths.map((s, i) => (
                    <div key={i} className="flex gap-2 text-xs text-gray-200 mb-2 p-2 rounded-lg bg-neon-green/10 border border-neon-green/30">
                      <span className="text-neon-green font-bold">✓</span>
                      <span className="font-medium">{s}</span>
                    </div>
                  ))}
                  <p className="text-xs text-neon-pink uppercase tracking-widest mb-3 mt-4 font-black">WEAKNESSES</p>
                  {result.projectA.weaknesses.map((w, i) => (
                    <div key={i} className="flex gap-2 text-xs text-gray-200 mb-2 p-2 rounded-lg bg-neon-pink/10 border border-neon-pink/30">
                      <span className="text-neon-pink font-bold">✗</span>
                      <span className="font-medium">{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Project B */}
              <div className={`space-y-3 animate-slide-up ${result.winner === 'B' ? 'ring-4 ring-neon-yellow/60 rounded-2xl p-2 shadow-neon-yellow' : ''}`} style={{ animationDelay: '0.3s' }}>
                <div className="glass-pink card-3d rounded-2xl p-6 border-2 border-neon-pink/40 shadow-neon-pink">
                  <p className="text-xs text-neon-pink uppercase tracking-widest mb-3 font-black">PROJECT_B</p>
                  <p className="text-6xl font-black text-neon-pink mb-3 drop-shadow-[0_0_20px_rgba(255,0,128,0.8)]">{result.projectB.roast_score}</p>
                  <p className="text-sm text-gray-200 italic font-medium">"{result.projectB.roast}"</p>
                </div>

                <div className="glass card-3d rounded-2xl p-5 border-2 border-neon-pink/20">
                  <p className="text-xs text-neon-pink uppercase tracking-widest mb-4 font-black">METRICS</p>
                  {[
                    { key: "innovation", label: "innovation", from: "from-neon-cyan", to: "to-neon-purple" },
                    { key: "feasibility", label: "feasibility", from: "from-neon-green", to: "to-neon-cyan" },
                    { key: "technical", label: "technical", from: "from-neon-orange", to: "to-neon-pink" },
                  ].map(({ key, label, from, to }) => (
                    <div key={key} className="mb-4 last:mb-0">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-gray-300 font-bold uppercase">{label}</span>
                        <span className="text-white font-black">{result.projectB[key]}/10</span>
                      </div>
                      <div className="h-3 bg-black/50 rounded-full overflow-hidden border-2 border-neon-pink/20">
                        <div className={`h-full bg-gradient-to-r ${from} ${to} transition-all duration-1000`} style={{ width: `${result.projectB[key] * 10}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="glass card-3d rounded-2xl p-5 border-2 border-neon-pink/20">
                  <p className="text-xs text-neon-green uppercase tracking-widest mb-3 font-black">STRENGTHS</p>
                  {result.projectB.strengths.map((s, i) => (
                    <div key={i} className="flex gap-2 text-xs text-gray-200 mb-2 p-2 rounded-lg bg-neon-green/10 border border-neon-green/30">
                      <span className="text-neon-green font-bold">✓</span>
                      <span className="font-medium">{s}</span>
                    </div>
                  ))}
                  <p className="text-xs text-neon-pink uppercase tracking-widest mb-3 mt-4 font-black">WEAKNESSES</p>
                  {result.projectB.weaknesses.map((w, i) => (
                    <div key={i} className="flex gap-2 text-xs text-gray-200 mb-2 p-2 rounded-lg bg-neon-pink/10 border border-neon-pink/30">
                      <span className="text-neon-pink font-bold">✗</span>
                      <span className="font-medium">{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => { setResult(null); setProjectA(""); setProjectB(""); }}
              className="w-full py-4 glass glass-hover card-3d text-neon-purple font-black rounded-2xl border-2 border-neon-purple/50 transition-all duration-300 hover:shadow-neon-purple animate-slide-up"
              style={{ animationDelay: '0.4s' }}
            >
              ⚔️ New Battle
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
