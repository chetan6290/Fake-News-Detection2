import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Link as LinkIcon, FileText, Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { predictNews, predictUrl } from "../utils/api";

const TABS = [
  { id: "text", label: "Text Input", icon: FileText },
  { id: "url", label: "URL Analysis", icon: LinkIcon },
];

const EXAMPLE_FAKE = {
  headline: "SHOCKING: Scientists BANNED from revealing cure for cancer — Big Pharma Conspiracy EXPOSED",
  text: "You won't believe what they've been hiding! A bombshell report reveals that mainstream media and the deep state have been covering up a miracle cure for decades. Whistleblowers are being silenced. Wake up, sheeple! The elites don't want you to know about this exclusive secret treatment. 100% guaranteed results censored by the FDA!",
};

const EXAMPLE_REAL = {
  headline: "Researchers find new drug compound shows promise in early Alzheimer's trials",
  text: "According to a peer-reviewed study published in Nature Medicine, researchers at MIT found that a novel drug compound significantly reduced amyloid plaques in early clinical trials. The study, which included 240 participants over 18 months, showed a 34% reduction in cognitive decline compared to placebo. Officials said larger Phase 3 trials are planned for 2025.",
};

export default function DetectionPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("text");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Text input state
  const [headline, setHeadline] = useState("");
  const [text, setText] = useState("");

  // URL state
  const [url, setUrl] = useState("");

  const handleTextSubmit = async () => {
    if (!text.trim()) {
      setError("Please enter article text.");
      return;
    }
    if (text.trim().length < 10) {
      setError("Text is too short (min 10 characters).");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await predictNews({ headline: headline.trim() || null, text: text.trim() });
      navigate("/result", { state: { result, input: { headline, text } } });
    } catch (err) {
      toast.error(err.message || "Analysis failed");
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUrlSubmit = async () => {
    if (!url.trim()) {
      setError("Please enter a URL.");
      return;
    }
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      setError("Please enter a valid URL starting with http:// or https://");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await predictUrl(url.trim());
      navigate("/result", { state: { result, input: { url } } });
    } catch (err) {
      toast.error(err.message || "URL analysis failed");
      setError(err.message || "Could not analyze URL. The site may block scraping.");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (example) => {
    setHeadline(example.headline);
    setText(example.text);
    setActiveTab("text");
    setError("");
  };

  return (
    <div className="page-enter max-w-3xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
          style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)" }}
        >
          <Shield size={28} color="var(--accent)" />
        </div>
        <h1
          className="font-display font-bold text-4xl mb-3"
          style={{ color: "var(--text)" }}
        >
          News Detector
        </h1>
        <p style={{ color: "var(--text-muted)" }}>
          Enter a news article or paste a URL to analyze its credibility.
        </p>
      </div>

      {/* Example buttons */}
      <div className="flex gap-3 mb-6 flex-wrap justify-center">
        <span className="text-sm" style={{ color: "var(--text-muted)", alignSelf: "center" }}>
          Try example:
        </span>
        <button
          onClick={() => loadExample(EXAMPLE_FAKE)}
          className="px-3 py-1.5 rounded-lg text-xs font-mono border transition-all hover:opacity-80"
          style={{
            background: "rgba(239,68,68,0.1)",
            borderColor: "rgba(239,68,68,0.3)",
            color: "#f87171",
          }}
        >
          Fake News Sample
        </button>
        <button
          onClick={() => loadExample(EXAMPLE_REAL)}
          className="px-3 py-1.5 rounded-lg text-xs font-mono border transition-all hover:opacity-80"
          style={{
            background: "rgba(34,197,94,0.1)",
            borderColor: "rgba(34,197,94,0.3)",
            color: "#4ade80",
          }}
        >
          Real News Sample
        </button>
      </div>

      {/* Card */}
      <div className="card" style={{ background: "var(--surface)" }}>
        {/* Tabs */}
        <div
          className="flex gap-1 p-1 rounded-xl mb-6"
          style={{ background: "var(--surface2)" }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setError(""); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all"
              style={{
                background: activeTab === tab.id ? "var(--accent)" : "transparent",
                color: activeTab === tab.id ? "white" : "var(--text-muted)",
              }}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Text input form */}
        {activeTab === "text" && (
          <div className="space-y-4">
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "var(--text-muted)" }}
              >
                Headline <span className="text-xs">(optional)</span>
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Enter news headline..."
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                maxLength={500}
              />
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "var(--text-muted)" }}
              >
                Article Text <span style={{ color: "var(--danger)" }}>*</span>
              </label>
              <textarea
                className="input-field"
                rows={8}
                placeholder="Paste the full article text here (minimum 10 characters)..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={10000}
              />
              <div
                className="text-right text-xs mt-1"
                style={{ color: "var(--text-muted)" }}
              >
                {text.length}/10,000
              </div>
            </div>

            {error && (
              <div
                className="flex items-center gap-2 p-3 rounded-lg text-sm"
                style={{
                  background: "rgba(239,68,68,0.1)",
                  borderColor: "rgba(239,68,68,0.3)",
                  border: "1px solid",
                  color: "#f87171",
                }}
              >
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            <button
              onClick={handleTextSubmit}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Shield size={18} />
                  Analyze Article
                </>
              )}
            </button>
          </div>
        )}

        {/* URL input form */}
        {activeTab === "url" && (
          <div className="space-y-4">
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: "var(--text-muted)" }}
              >
                Article URL
              </label>
              <input
                type="url"
                className="input-field"
                placeholder="https://example.com/news-article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <div
              className="flex items-start gap-2 p-3 rounded-lg text-xs"
              style={{
                background: "var(--surface2)",
                color: "var(--text-muted)",
              }}
            >
              <LinkIcon size={13} className="mt-0.5 shrink-0" />
              TruthLens will scrape the article content and run the AI analysis. Some sites
              may block automated access.
            </div>

            {error && (
              <div
                className="flex items-center gap-2 p-3 rounded-lg text-sm border"
                style={{
                  background: "rgba(239,68,68,0.1)",
                  borderColor: "rgba(239,68,68,0.3)",
                  color: "#f87171",
                }}
              >
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            <button
              onClick={handleUrlSubmit}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Fetching & Analyzing...
                </>
              ) : (
                <>
                  <LinkIcon size={18} />
                  Analyze URL
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
