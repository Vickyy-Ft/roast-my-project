import { useState } from "react";

const STYLES = {
  professor: {
    label: "🧑‍🏫 PROFESSOR",
    tag: "LOW",
    tagColor: "text-blue-400",
    border: "border-blue-600",
    activeBg: "bg-gradient-to-br from-blue-600 to-blue-400",
    activeText: "text-white font-black drop-shadow-md",
  },
  senior: {
    label: "🧑‍💻 SENIOR DEV",
    tag: "MEDIUM",
    tagColor: "text-amber-400",
    border: "border-amber-600",
    activeBg: "bg-gradient-to-br from-amber-600 to-amber-400",
    activeText: "text-white font-black drop-shadow-md",
  },
  savage: {
    label: "🔥 SAVAGE",
    tag: "CRITICAL",
    tagColor: "text-red-400",
    border: "border-red-600",
    activeBg: "bg-gradient-to-br from-red-600 to-red-400",
    activeText: "text-white font-black drop-shadow-md",
  },
  techbro: {
    label: "🤖 TECH BRO",
    tag: "DISRUPTIVE",
    tagColor: "text-purple-400",
    border: "border-purple-600",
    activeBg: "bg-gradient-to-br from-purple-600 to-purple-400",
    activeText: "text-white font-black drop-shadow-md",
  },
  boomer: {
    label: "👴 BOOMER",
    tag: "OLD SCHOOL",
    tagColor: "text-gray-400",
    border: "border-gray-600",
    activeBg: "bg-gradient-to-br from-gray-600 to-gray-400",
    activeText: "text-white font-black drop-shadow-md",
  },
  investor: {
    label: "🎓 INVESTOR",
    tag: "BUSINESS",
    tagColor: "text-green-400",
    border: "border-green-600",
    activeBg: "bg-gradient-to-br from-green-600 to-green-400",
    activeText: "text-white font-black drop-shadow-md",
  },
  sleepy: {
    label: "😴 SLEEPY",
    tag: "MEH",
    tagColor: "text-indigo-400",
    border: "border-indigo-600",
    activeBg: "bg-gradient-to-br from-indigo-600 to-indigo-400",
    activeText: "text-white font-black drop-shadow-md",
  },
};

const LOADING_MESSAGES = [
  "Analyzing your architectural choices...",
  "Counting your TODO comments...",
  "Checking if you used jQuery in 2026...",
  "Reading your commit messages...",
  "Judging your variable names...",
  "Looking for God objects...",
  "Measuring technical debt...",
  "Evaluating your database schema...",
  "Inspecting your error handling...",
  "Reviewing your test coverage...",
];

function Bar({ value, color }) {
  return (
    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
      <div
        className={`h-full ${color} rounded-full transition-all`}
        style={{ width: `${Math.min(value * 10, 100)}%` }}
      />
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export default function RoastMyProject() {
  const [desc, setDesc] = useState("");
  const [style, setStyle] = useState("savage");
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleRoast = async () => {
    if (!desc.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);

    // Rotate through loading messages
    let messageIndex = 0;
    setLoadingMessage(LOADING_MESSAGES[0]);
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[messageIndex]);
    }, 2000);

    try {
      // Call Lambda Function URL from environment variable
      const API_URL = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_URL}/api/roast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: desc,
          style: style,
        }),
      });

      clearInterval(messageInterval);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (e) {
      clearInterval(messageInterval);
      setError(
        e.message.includes("fetch")
          ? "CONNECTION_FAILED: Backend not responding. Is it running?"
          : `REQUEST_FAILED: ${e.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = [
      `🔥 ROAST SCORE: ${result.roast_score}/100`,
      ``,
      `"${result.roast}"`,
      ``,
      `Innovation: ${result.innovation}/10`,
      `Feasibility: ${result.feasibility}/10`,
      `Technical: ${result.technical}/10`,
      ``,
      `Verdict: ${result.verdict}`,
    ].join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scoreColor =
    result
      ? result.roast_score >= 70
        ? "text-red-400"
        : result.roast_score >= 40
        ? "text-amber-400"
        : "text-green-400"
      : "text-white";

  return (
    <div className="min-h-screen p-4 font-sans text-gray-100 relative z-10">
      <div className="max-w-xl mx-auto py-8">

        {/* Header with 3D effect */}
        <div className="mb-8 animate-slide-up">
          <p className="text-xs text-gray-500 mb-1 select-none font-mono">
            $ ./roast-my-project --no-mercy
          </p>
          <h1 className="text-4xl font-black tracking-tight mb-1" style={{
            background: 'linear-gradient(135deg, #FFFFFF 0%, #FFD700 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 30px rgba(255, 215, 0, 0.6), 0 0 60px rgba(255, 215, 0, 0.3)'
          }}>
            <span style={{ WebkitTextFillColor: 'initial' }}>🔥</span> ROAST_MY_PROJECT
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            AI-powered project debugger • v2.0.0 • no survivors
          </p>
        </div>

        {!result ? (
          /* ── INPUT PHASE ───────────────────────────────── */
          <div className="space-y-5">

            {/* Textarea with glassmorphism */}
            <div className="animate-fade-in">
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-2 font-bold">
                PROJECT_DESCRIPTION
              </p>
              <div className="glass card-3d rounded-2xl shadow-3d overflow-hidden">
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleRoast();
                  }}
                  placeholder={"// describe your project honestly\n// the AI can smell BS..."}
                  rows={6}
                  className="w-full bg-black/50 border-0 p-5 text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:bg-black/70 transition-all shadow-inner font-mono text-sm leading-relaxed block"
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-600 px-1">
                <span>⌘/Ctrl+Enter to roast</span>
                <span className="font-mono">{desc.length} chars</span>
              </div>
            </div>

            {/* Style Selector with glassmorphism */}
            <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-3 font-bold">
                SEVERITY_LEVEL
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(STYLES).map(([key, s]) => (
                  <button
                    key={key}
                    onClick={() => setStyle(key)}
                    className={`group relative py-4 px-3 rounded-xl font-bold text-xs transition-all duration-300 card-3d overflow-hidden ${
                      style === key
                        ? `${s.activeBg} ${s.activeText} shadow-3d-hover`
                        : `glass glass-hover ${s.border}`
                    }`}
                  >
                    {/* Animated background gradient */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${style === key ? 'from-white/20 to-transparent' : 'from-transparent to-transparent'} transition-all duration-300`}></div>
                    
                    <div className="relative z-10">
                      <div className={`text-xs font-black mb-1 ${style === key ? "" : s.tagColor}`}>
                        {s.tag}
                      </div>
                      <div className="text-sm">{s.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* CTA with 3D effect and vibrant neon glow */}
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <button
                onClick={handleRoast}
                disabled={loading || !desc.trim()}
                className={`w-full py-5 rounded-2xl font-black text-lg tracking-widest transition-all duration-300 relative overflow-hidden group ${
                  loading || !desc.trim()
                    ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed border-2 border-gray-700'
                    : 'bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan text-white shadow-neon-pink hover:shadow-neon-cyan card-3d border-2 border-neon-cyan/50 animate-pulse-glow'
                }`}
              >
                {/* Animated shine effect */}
                {!loading && desc.trim() && (
                  <>
                    <div className="absolute inset-0 bg-shimmer-gradient -translate-x-full group-hover:translate-x-full transition-transform duration-1000 animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </>
                )}
                
                <span className="relative z-10 drop-shadow-lg">
                  {loading ? (
                    <span className="flex items-center justify-center gap-3 flex-col">
                      <div className="flex items-center gap-3">
                        <Spinner />
                        <span className="bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
                          ANALYZING_PROJECT...
                        </span>
                      </div>
                      <span className="text-xs text-neon-cyan/80 font-normal">{loadingMessage}</span>
                    </span>
                  ) : (
                    <span className="drop-shadow-[0_0_15px_rgba(255,0,128,0.8)] font-mono">
                      $ EXECUTE_ROAST
                    </span>
                  )}
                </span>
              </button>
            </div>

            {error && (
              <div className="glass border-2 border-red-500/50 rounded-2xl p-4 text-red-400 text-xs animate-slide-up shadow-neon-red">
                <div className="flex items-start gap-2">
                  <span className="text-lg">⚠</span>
                  <span>{error}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ── RESULT PHASE ──────────────────────────────── */
          <div className="space-y-4">

            {/* Score with 3D effect and vibrant neon glow */}
            <div className="glass-cyan card-3d rounded-2xl p-8 flex items-end gap-4 shadow-3d animate-slide-up relative overflow-hidden border-2 border-neon-cyan/30">
              {/* Animated background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/10 via-neon-purple/10 to-neon-cyan/10 animate-pulse-glow"></div>
              
              <div className="relative z-10">
                <p className="text-xs text-neon-cyan uppercase tracking-widest mb-2 font-black">
                  ROAST_SEVERITY
                </p>
                <p className={`text-8xl font-black leading-none ${scoreColor} drop-shadow-2xl`} style={{
                  textShadow: result.roast_score >= 70 
                    ? '0 0 30px #FF0080, 0 0 60px #FF0080, 0 0 90px #FF0080' 
                    : result.roast_score >= 40 
                    ? '0 0 30px #FFD700, 0 0 60px #FFD700' 
                    : '0 0 30px #00FF7F, 0 0 60px #00FF7F'
                }}>
                  {result.roast_score}
                </p>
              </div>
              <p className="text-neon-cyan/60 text-lg pb-3 relative z-10 font-bold">/100</p>
            </div>

            {/* Roast line with vibrant neon border */}
            <div className="glass-pink card-3d rounded-2xl p-6 border-2 border-neon-pink/50 shadow-neon-pink animate-slide-up relative overflow-hidden" style={{ animationDelay: '0.1s' }}>
              <div className="absolute inset-0 bg-neon-pink/5"></div>
              <p className="text-xs text-neon-pink uppercase tracking-widest mb-3 font-black flex items-center gap-2 relative z-10">
                <span className="inline-block w-2 h-2 bg-neon-pink rounded-full animate-pulse shadow-neon-pink"></span>
                CRITICAL:
              </p>
              <p className="text-lg text-white font-bold leading-snug relative z-10">
                "{result.roast}"
              </p>
            </div>

            {/* Metrics with vibrant glassmorphism */}
            <div className="glass-purple card-3d rounded-2xl p-6 shadow-3d animate-slide-up border-2 border-neon-purple/30" style={{ animationDelay: '0.2s' }}>
              <p className="text-xs text-neon-purple uppercase tracking-widest mb-5 font-black">
                METRICS[]
              </p>
              {[
                { key: "innovation", label: "innovation", from: "from-neon-cyan", to: "to-neon-purple", shadow: "shadow-neon-cyan" },
                { key: "feasibility", label: "feasibility", from: "from-neon-green", to: "to-neon-cyan", shadow: "shadow-neon-green" },
                { key: "technical", label: "technical", from: "from-neon-orange", to: "to-neon-pink", shadow: "shadow-neon-orange" },
              ].map(({ key, label, from, to, shadow }) => (
                <div key={key} className="mb-5 last:mb-0">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-300 font-bold uppercase tracking-wide">{label}</span>
                    <span className="text-white font-black text-sm">{result[key]}/10</span>
                  </div>
                  <div className="h-4 bg-black/50 rounded-full overflow-hidden backdrop-blur-sm border-2 border-white/10 relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
                    <div 
                      className={`h-full bg-gradient-to-r ${from} ${to} rounded-full transition-all duration-1000 ease-out ${shadow}`}
                      style={{ width: `${Math.min(result[key] * 10, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Weaknesses with vibrant glassmorphism */}
            <div className="glass card-3d rounded-2xl p-6 shadow-3d animate-slide-up border-2 border-neon-orange/30 shadow-neon-orange" style={{ animationDelay: '0.3s' }}>
              <p className="text-xs text-neon-orange uppercase tracking-widest mb-4 font-black flex items-center gap-2">
                <span className="text-xl">⚠</span>
                WARNINGS[{result.weaknesses?.length ?? 0}]
              </p>
              <div className="space-y-3">
                {result.weaknesses?.map((w, i) => (
                  <div key={i} className="flex gap-3 text-sm text-gray-200 p-4 rounded-xl bg-neon-orange/10 border-2 border-neon-orange/30 backdrop-blur-sm hover:bg-neon-orange/20 hover:border-neon-orange/50 transition-all duration-300">
                    <span className="text-neon-orange mt-0.5 text-xl drop-shadow-[0_0_10px_rgba(255,69,0,0.8)]">⚠</span>
                    <span className="flex-1 font-medium">{w}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Improvements with vibrant glassmorphism */}
            <div className="glass card-3d rounded-2xl p-6 shadow-3d animate-slide-up border-2 border-neon-green/30 shadow-neon-green" style={{ animationDelay: '0.4s' }}>
              <p className="text-xs text-neon-green uppercase tracking-widest mb-4 font-black flex items-center gap-2">
                <span className="text-xl">💡</span>
                SUGGESTED_FIXES[{result.improvements?.length ?? 0}]
              </p>
              <div className="space-y-3">
                {result.improvements?.map((imp, i) => (
                  <div key={i} className="flex gap-3 text-sm text-gray-200 p-4 rounded-xl bg-neon-green/10 border-2 border-neon-green/30 backdrop-blur-sm hover:bg-neon-green/20 hover:border-neon-green/50 transition-all duration-300">
                    <span className="text-neon-green mt-0.5 font-bold text-lg drop-shadow-[0_0_10px_rgba(0,255,127,0.8)]">→</span>
                    <span className="flex-1 font-medium">{imp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verdict with vibrant neon glow */}
            <div className="glass card-3d rounded-2xl p-6 border-2 border-neon-cyan/50 shadow-neon-cyan animate-slide-up relative overflow-hidden" style={{ animationDelay: '0.5s' }}>
              <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/5 to-neon-green/5"></div>
              <p className="text-xs text-neon-cyan uppercase tracking-widest mb-3 font-black flex items-center gap-2 relative z-10">
                <span className="inline-block w-3 h-3 bg-neon-cyan rounded-full animate-pulse shadow-neon-cyan"></span>
                FINAL_VERDICT:
              </p>
              <p className="text-sm text-white leading-relaxed font-medium relative z-10">{result.verdict}</p>
            </div>

            {/* Action buttons with vibrant 3D effect */}
            <div className="grid grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: '0.6s' }}>
              <button
                onClick={() => { setResult(null); setDesc(""); }}
                className="glass glass-hover card-3d py-4 text-neon-cyan font-black rounded-xl border-2 border-neon-cyan/50 transition-all duration-300 hover:shadow-neon-cyan text-sm tracking-wider"
              >
                🔄 New Project
              </button>
              <button
                onClick={handleCopy}
                className="glass glass-hover card-3d py-4 text-neon-purple font-black rounded-xl border-2 border-neon-purple/50 transition-all duration-300 hover:shadow-neon-purple text-sm tracking-wider"
              >
                {copied ? "✓ Copied!" : "📋 Copy Roast"}
              </button>
            </div>

            <p className="text-center text-xs text-gray-500 pt-2 animate-fade-in" style={{ animationDelay: '0.7s' }}>
              ROAST_STYLE: <span className="text-neon-pink font-black">{style.toUpperCase()}</span> • 
              <span className="text-neon-cyan"> roast-my-project v2.0</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
