import { useLocation, useNavigate, Link } from "react-router-dom";
import { Shield, AlertTriangle, CheckCircle, ChevronLeft, BarChart2, Clock, ExternalLink } from "lucide-react";
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  PieChart, Pie, Legend,
} from "recharts";

function CredibilityGauge({ score }) {
  const color = score >= 65 ? "#22c55e" : score >= 35 ? "#f59e0b" : "#ef4444";
  const data = [
    { name: "score", value: score, fill: color },
    { name: "remainder", value: 100 - score, fill: "transparent" },
  ];

  return (
    <div className="relative w-40 h-40 mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="70%"
          outerRadius="100%"
          barSize={12}
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar dataKey="value" cornerRadius={6} background={{ fill: "var(--surface2)" }} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center mt-4">
        <span className="font-display font-bold text-3xl" style={{ color }}>
          {score}
        </span>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          Credibility
        </span>
      </div>
    </div>
  );
}

function ConfidenceBar({ probFake, probReal }) {
  const data = [
    { name: "Fake", value: Math.round(probFake * 100), fill: "#ef4444" },
    { name: "Real", value: Math.round(probReal * 100), fill: "#22c55e" },
  ];

  return (
    <ResponsiveContainer width="100%" height={80}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 20 }}>
        <XAxis type="number" domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <YAxis type="category" dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 12, fontFamily: "Syne" }} width={36} />
        <Tooltip
          formatter={(val) => [`${val}%`]}
          contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)" }}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, input } = location.state || {};

  if (!result) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <Shield size={48} color="var(--text-muted)" className="mb-4" />
        <h2 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text)" }}>
          No results found
        </h2>
        <p className="mb-6" style={{ color: "var(--text-muted)" }}>
          Please run an analysis first.
        </p>
        <Link to="/detect" className="btn-primary">Analyze News</Link>
      </div>
    );
  }

  const isFake = result.label === "FAKE";
  const mainColor = isFake ? "#ef4444" : "#22c55e";
  const mainBg = isFake ? "rgba(239,68,68,0.08)" : "rgba(34,197,94,0.08)";
  const mainBorder = isFake ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)";
  const confidencePct = Math.round(result.confidence * 100);

  return (
    <div className="page-enter max-w-4xl mx-auto px-4 py-12">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm mb-8 hover:opacity-80 transition-opacity"
        style={{ color: "var(--text-muted)" }}
      >
        <ChevronLeft size={16} />
        Back to analysis
      </button>

      {/* Verdict Banner */}
      <div
        className="card mb-6 p-8 text-center"
        style={{ background: mainBg, borderColor: mainBorder }}
      >
        <div className="flex justify-center mb-4">
          {isFake ? (
            <AlertTriangle size={48} color={mainColor} />
          ) : (
            <CheckCircle size={48} color={mainColor} />
          )}
        </div>
        <h1
          className="font-display font-bold text-5xl sm:text-6xl mb-2"
          style={{ color: mainColor }}
        >
          {isFake ? "FAKE NEWS" : "REAL NEWS"}
        </h1>
        <p className="text-lg mb-4" style={{ color: "var(--text-muted)" }}>
          {confidencePct}% confidence
        </p>
        <div
          className="h-3 rounded-full overflow-hidden max-w-sm mx-auto"
          style={{ background: "var(--surface2)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${confidencePct}%`, background: mainColor }}
          />
        </div>
      </div>

      {/* Analysis text */}
      {result.analysis && (
        <div
          className="card mb-6 p-5 flex items-start gap-3"
          style={{ background: "var(--surface)" }}
        >
          <BarChart2 size={18} color="var(--accent)" className="mt-0.5 shrink-0" />
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {result.analysis}
          </p>
        </div>
      )}

      {/* Metrics grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
        {/* Credibility gauge */}
        <div className="card text-center" style={{ background: "var(--surface)" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            CREDIBILITY SCORE
          </h3>
          <CredibilityGauge score={result.credibility_score} />
        </div>

        {/* Probability bars */}
        <div className="card sm:col-span-1 lg:col-span-2" style={{ background: "var(--surface)" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            PREDICTION BREAKDOWN
          </h3>
          <ConfidenceBar probFake={result.probabilities?.fake} probReal={result.probabilities?.real} />

          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-lg" style={{ background: "var(--surface2)" }}>
              <div className="font-display font-bold text-xl" style={{ color: "#ef4444" }}>
                {Math.round((result.probabilities?.fake || 0) * 100)}%
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>Fake probability</div>
            </div>
            <div className="p-3 rounded-lg" style={{ background: "var(--surface2)" }}>
              <div className="font-display font-bold text-xl" style={{ color: "#22c55e" }}>
                {Math.round((result.probabilities?.real || 0) * 100)}%
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>Real probability</div>
            </div>
          </div>
        </div>
      </div>

      {/* Suspicious words */}
      {result.suspicious_words && result.suspicious_words.length > 0 && (
        <div className="card mb-6" style={{ background: "var(--surface)" }}>
          <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
            <AlertTriangle size={15} color="#f59e0b" />
            SUSPICIOUS LANGUAGE DETECTED ({result.suspicious_words.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.suspicious_words.map((word) => (
              <span
                key={word}
                className="px-3 py-1.5 rounded-lg text-xs font-mono border"
                style={{
                  background: "rgba(239,68,68,0.1)",
                  borderColor: "rgba(239,68,68,0.3)",
                  color: "#f87171",
                }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Highlighted text */}
      {result.highlighted_text && input?.text && (
        <div className="card mb-6" style={{ background: "var(--surface)" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            ANALYZED TEXT
          </h3>
          {input.headline && (
            <p
              className="font-display font-semibold text-lg mb-3"
              style={{ color: "var(--text)" }}
            >
              {input.headline}
            </p>
          )}
          <div
            className="text-sm leading-relaxed p-4 rounded-xl"
            style={{
              background: "var(--surface2)",
              color: "var(--text-muted)",
              maxHeight: "300px",
              overflowY: "auto",
            }}
            dangerouslySetInnerHTML={{ __html: result.highlighted_text }}
          />
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            <span style={{ color: "#f87171" }}>Highlighted</span> words indicate suspicious/sensationalist language.
          </p>
        </div>
      )}

      {/* URL source */}
      {input?.url && (
        <div
          className="flex items-center gap-2 p-3 rounded-lg text-sm mb-6 border"
          style={{
            background: "var(--surface2)",
            borderColor: "var(--border)",
            color: "var(--text-muted)",
          }}
        >
          <ExternalLink size={14} />
          <span className="truncate">{input.url}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/detect" className="btn-primary flex-1 text-center py-3">
          Analyze Another Article
        </Link>
        <Link
          to="/history"
          className="flex-1 text-center py-3 rounded-xl font-display font-semibold border transition-all hover:opacity-80"
          style={{
            borderColor: "var(--border)",
            color: "var(--text-muted)",
            background: "var(--surface)",
          }}
        >
          View History
        </Link>
      </div>
    </div>
  );
}
