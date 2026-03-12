import { Link } from "react-router-dom";
import { Shield, Zap, Brain, Globe, Clock, ChevronRight, BarChart2, Search } from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "DistilBERT AI",
    desc: "State-of-the-art transformer model trained on thousands of real and fake news articles.",
    color: "#6366f1",
  },
  {
    icon: Zap,
    title: "Instant Analysis",
    desc: "Get predictions with confidence scores in under 2 seconds.",
    color: "#a855f7",
  },
  {
    icon: Globe,
    title: "URL Detection",
    desc: "Paste any news article URL and let TruthLens scrape & analyze it automatically.",
    color: "#3b82f6",
  },
  {
    icon: BarChart2,
    title: "Credibility Score",
    desc: "Multi-dimensional credibility scoring combining ML predictions and linguistic signals.",
    color: "#f59e0b",
  },
  {
    icon: Search,
    title: "Suspicious Words",
    desc: "Highlights sensationalist language and clickbait phrases that indicate fake news.",
    color: "#ef4444",
  },
  {
    icon: Clock,
    title: "History Tracking",
    desc: "All your analyses are saved to MongoDB for future reference and patterns.",
    color: "#22c55e",
  },
];

const STATS = [
  { value: "94.2%", label: "Accuracy" },
  { value: "~1.2s", label: "Avg Response" },
  { value: "45K+", label: "Articles Trained" },
  { value: "2", label: "Classes" },
];

export default function HomePage() {
  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center px-4 text-center overflow-hidden">
        {/* Background glow orbs */}
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-10 pointer-events-none"
          style={{ background: "radial-gradient(circle, #6366f1 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-10 right-10 w-96 h-96 rounded-full opacity-8 pointer-events-none"
          style={{ background: "radial-gradient(circle, #a855f7 0%, transparent 70%)" }}
        />

        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono mb-8 border"
          style={{
            background: "var(--surface2)",
            borderColor: "var(--border)",
            color: "var(--accent)",
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: "var(--accent)" }}
          />
          Powered by DistilBERT Transformer
        </div>

        {/* Headline */}
        <h1
          className="font-display font-bold text-5xl sm:text-6xl md:text-7xl lg:text-8xl mb-6 leading-none"
          style={{ color: "var(--text)" }}
        >
          Detect
          <br />
          <span
            style={{
              background: "linear-gradient(135deg, #6366f1, #a855f7, #3b82f6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Fake News
          </span>
          <br />
          Instantly
        </h1>

        <p
          className="max-w-xl text-lg leading-relaxed mb-10"
          style={{ color: "var(--text-muted)" }}
        >
          TruthLens uses transformer AI to analyze news articles, detect misinformation,
          and give you a credibility score — in real time.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/detect"
            className="btn-primary flex items-center gap-2 justify-center text-base py-4 px-8"
          >
            Start Analyzing
            <ChevronRight size={18} />
          </Link>
          <Link
            to="/about"
            className="flex items-center gap-2 justify-center px-8 py-4 rounded-xl font-display font-semibold text-base border transition-all hover:border-opacity-70"
            style={{
              borderColor: "var(--border)",
              color: "var(--text-muted)",
              background: "var(--surface)",
            }}
          >
            How it works
          </Link>
        </div>

        {/* Stats row */}
        <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-2xl">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="card text-center py-4"
              style={{ background: "var(--surface)" }}
            >
              <div
                className="font-display font-bold text-3xl mb-1"
                style={{ color: "var(--accent)" }}
              >
                {stat.value}
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="font-display font-bold text-4xl sm:text-5xl mb-4"
              style={{ color: "var(--text)" }}
            >
              Everything you need
            </h2>
            <p style={{ color: "var(--text-muted)" }}>
              A complete AI pipeline from raw text to actionable credibility insights.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="card group hover:border-opacity-50 transition-all duration-300 gradient-border"
                style={{ background: "var(--surface)" }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${feature.color}20` }}
                >
                  <feature.icon size={20} color={feature.color} />
                </div>
                <h3
                  className="font-display font-semibold text-lg mb-2"
                  style={{ color: "var(--text)" }}
                >
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div
          className="max-w-2xl mx-auto card p-12"
          style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(168,85,247,0.08))",
            borderColor: "rgba(99,102,241,0.3)",
          }}
        >
          <Shield size={40} color="var(--accent)" className="mx-auto mb-6" />
          <h2
            className="font-display font-bold text-4xl mb-4"
            style={{ color: "var(--text)" }}
          >
            Ready to fact-check?
          </h2>
          <p className="mb-8" style={{ color: "var(--text-muted)" }}>
            Paste any article or URL and get an AI-powered credibility analysis in seconds.
          </p>
          <Link to="/detect" className="btn-primary inline-flex items-center gap-2 text-base py-4 px-10">
            Detect Now <ChevronRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
