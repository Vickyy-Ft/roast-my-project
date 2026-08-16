import { useState } from "react";

const STYLES = {
  professor: {
    label: "🧑‍🏫 PROFESSOR",
    tag: "LOW",
    tagColor: "text-blue-400",
    border: "border-blue-600",
    activeBg: "bg-blue-500",
    activeText: "text-black",
    prompt:
      "Speak as a disappointed but measured academic professor. Use formal, condescending academic language. Reference software engineering papers and best practices.",
  },
  senior: {
    label: "🧑‍💻 SENIOR DEV",
    tag: "MEDIUM",
    tagColor: "text-amber-400",
    border: "border-amber-600",
    activeBg: "bg-amber-500",
    activeText: "text-black",
    prompt:
      "Speak as a jaded senior developer who has seen every bad project twice. Use dry, world-weary humor and developer slang. Lots of eye-rolls.",
  },
  savage: {
    label: "🔥 SAVAGE",
    tag: "CRITICAL",
    tagColor: "text-red-400",
    border: "border-red-600",
    activeBg: "bg-red-500",
    activeText: "text-white",
    prompt:
      "Absolutely no mercy. Be devastatingly savage about the project. Maximum burns, zero chill. But keep it technical, not personal.",
  },
};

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
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleRoast = async () => {
    if (!desc.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: `You are RoastBot, a senior software engineer who delivers brutally honest project critiques. ${STYLES[style].prompt}

Analyze the project and return ONLY valid JSON — no markdown, no backticks, no explanation. Exactly this structure:
{
  "roast_score": <integer 1-100, higher means more roast-worthy>,
  "roast": "<single punchy one-liner, max 15 words, about the PROJECT not the person>",
  "innovation": <integer 1-10>,
  "feasibility": <integer 1-10>,
  "technical": <integer 1-10>,
  "weaknesses": ["<specific weakness>", "<specific weakness>", "<specific weakness>"],
  "improvements": ["<actionable fix>", "<actionable fix>", "<actionable fix>"],
  "verdict": "<one sentence final verdict>"
}

Rules: never attack personal identity or appearance. Roast the project, not the person. Be specific and technical.`,
          messages: [{ role: "user", content: `Project to roast: ${desc}` }],
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw = data.content?.[0]?.text || "{}";
      const cleaned = raw.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(cleaned));
    } catch (e) {
      setError(
        e.message.includes("JSON")
          ? "PARSE_ERROR: Roast too devastating to process. Try again."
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
    <div className="min-h-screen bg-gray-950 text-gray-200 p-4 font-mono">
      <div className="max-w-xl mx-auto py-8">

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs text-gray-600 mb-1 select-none">
            $ ./roast-my-project --no-mercy
          </p>
          <h1 className="text-3xl font-black tracking-tight text-white">
            🔥 ROAST_MY_PROJECT
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            AI-powered project debugger • v1.0.0 • no survivors
          </p>
        </div>

        {!result ? (
          /* ── INPUT PHASE ───────────────────────────────── */
          <div className="space-y-5">

            {/* Textarea */}
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-widest mb-2">
                PROJECT_DESCRIPTION
              </p>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleRoast();
                }}
                placeholder={"// describe your project honestly\n// the AI can smell BS..."}
                rows={6}
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-4 text-gray-200 placeholder-gray-700 resize-none focus:outline-none focus:border-red-600 transition-colors text-sm leading-relaxed"
              />
              <div className="flex justify-between mt-1 text-xs text-gray-700">
                <span>Ctrl+Enter to roast</span>
                <span>{desc.length} chars</span>
              </div>
            </div>

            {/* Style Selector */}
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-widest mb-2">
                SEVERITY_LEVEL
              </p>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(STYLES).map(([key, s]) => (
                  <button
                    key={key}
                    onClick={() => setStyle(key)}
                    className={`py-3 px-2 rounded-xl border font-bold text-xs transition-all ${
                      style === key
                        ? `${s.activeBg} ${s.activeText} border-transparent`
                        : `bg-gray-900 ${s.tagColor} ${s.border} hover:bg-gray-800`
                    }`}
                  >
                    <div className={`text-xs font-black ${style === key ? "" : s.tagColor}`}>
                      {s.tag}
                    </div>
                    <div className="mt-1">{s.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={handleRoast}
              disabled={loading || !desc.trim()}
              className="w-full py-4 rounded-xl font-black text-base tracking-widest transition-all bg-red-600 hover:bg-red-500 text-white disabled:bg-gray-900 disabled:text-gray-700 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <Spinner />
                  ANALYZING_PROJECT...
                </span>
              ) : (
                "$ EXECUTE_ROAST"
              )}
            </button>

            {error && (
              <div className="text-red-400 text-xs bg-red-900 border border-red-700 rounded-xl p-3">
                ⚠ {error}
              </div>
            )}
          </div>
        ) : (
          /* ── RESULT PHASE ──────────────────────────────── */
          <div className="space-y-3">

            {/* Score */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-end gap-3">
              <div>
                <p className="text-xs text-gray-600 uppercase tracking-widest mb-1">
                  ROAST_SEVERITY
                </p>
                <p className={`text-7xl font-black leading-none ${scoreColor}`}>
                  {result.roast_score}
                </p>
              </div>
              <p className="text-gray-700 text-sm pb-2">/100</p>
            </div>

            {/* Roast line */}
            <div className="bg-gray-900 border border-red-900 rounded-xl p-5">
              <p className="text-xs text-red-700 uppercase tracking-widest mb-3">
                CRITICAL:
              </p>
              <p className="text-lg text-white font-bold leading-snug">
                "{result.roast}"
              </p>
            </div>

            {/* Metrics */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-xs text-gray-600 uppercase tracking-widest mb-4">
                METRICS[]
              </p>
              {[
                { key: "innovation", label: "innovation", color: "bg-blue-500" },
                { key: "feasibility", label: "feasibility", color: "bg-green-500" },
                { key: "technical", label: "technical", color: "bg-amber-500" },
              ].map(({ key, label, color }) => (
                <div key={key} className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">{label}</span>
                    <span className="text-gray-300 font-bold">{result[key]}/10</span>
                  </div>
                  <Bar value={result[key]} color={color} />
                </div>
              ))}
            </div>

            {/* Weaknesses */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-xs text-gray-600 uppercase tracking-widest mb-3">
                WARNINGS[{result.weaknesses?.length ?? 0}]
              </p>
              <div className="space-y-2">
                {result.weaknesses?.map((w, i) => (
                  <div key={i} className="flex gap-2 text-sm text-gray-300">
                    <span className="text-amber-500 mt-0.5">⚠</span>
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Improvements */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-xs text-gray-600 uppercase tracking-widest mb-3">
                SUGGESTED_FIXES[{result.improvements?.length ?? 0}]
              </p>
              <div className="space-y-2">
                {result.improvements?.map((imp, i) => (
                  <div key={i} className="flex gap-2 text-sm text-gray-300">
                    <span className="text-green-500 mt-0.5">→</span>
                    <span>{imp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verdict */}
            <div className="bg-gray-900 border border-green-900 rounded-xl p-5">
              <p className="text-xs text-green-800 uppercase tracking-widest mb-2">
                FINAL_VERDICT:
              </p>
              <p className="text-sm text-green-400">{result.verdict}</p>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => { setResult(null); setDesc(""); }}
                className="py-3 bg-gray-900 hover:bg-gray-800 text-gray-400 text-sm font-bold rounded-xl border border-gray-800 transition-all"
              >
                🔄 New Project
              </button>
              <button
                onClick={handleCopy}
                className="py-3 bg-gray-900 hover:bg-gray-800 text-gray-400 text-sm font-bold rounded-xl border border-gray-800 transition-all"
              >
                {copied ? "✓ Copied!" : "📋 Copy Roast"}
              </button>
            </div>

            <p className="text-center text-xs text-gray-700 pt-1">
              ROAST_STYLE: {style.toUpperCase()} • roast-my-project v1.0
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
