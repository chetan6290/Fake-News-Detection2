import { Brain, Database, Server, Globe, Shield, Github, ExternalLink } from "lucide-react";

const STACK = [
  {
    icon: Brain,
    title: "DistilBERT Model",
    items: [
      "DistilBERT fine-tuned on LIAR dataset",
      "66M parameters, 40% smaller than BERT",
      "512 token max input, 2-class classification",
      "Confidence scoring via softmax probabilities",
    ],
    color: "#6366f1",
  },
  {
    icon: Server,
    title: "FastAPI Backend",
    items: [
      "Python FastAPI with async support",
      "Rate limiting (30 req/min per IP)",
      "Input validation & HTML sanitization",
      "Background task queue for DB writes",
    ],
    color: "#3b82f6",
  },
  {
    icon: Database,
    title: "MongoDB Atlas",
    items: [
      "Motor async MongoDB driver",
      "Indexed by created_at and label",
      "Stores all predictions with metadata",
      "TTL indexes for data management",
    ],
    color: "#22c55e",
  },
  {
    icon: Globe,
    title: "React Frontend",
    items: [
      "React 18 + Vite + React Router v6",
      "Tailwind CSS with CSS variables",
      "Recharts for data visualization",
      "Dark/light mode with persistence",
    ],
    color: "#f59e0b",
  },
];

const MODEL_STEPS = [
  { step: "01", title: "Text Input", desc: "User submits headline + article text or a URL." },
  { step: "02", title: "Preprocessing", desc: "Text is sanitized, tokenized by DistilBERT tokenizer (max 512 tokens)." },
  { step: "03", title: "Inference", desc: "DistilBERT forward pass produces logits for FAKE and REAL classes." },
  { step: "04", title: "Scoring", desc: "Softmax converts logits to probabilities. Rule-based signals augment the score." },
  { step: "05", title: "Credibility", desc: "Credibility score (0–100) combines ML probability, suspicious words, and citation signals." },
  { step: "06", title: "Response", desc: "Label, confidence, suspicious word highlights, and analysis text returned to frontend." },
];

export default function AboutPage() {
  return (
    <div className="page-enter max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5"
          style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)" }}
        >
          <Shield size={32} color="var(--accent)" />
        </div>
        <h1 className="font-display font-bold text-5xl mb-4" style={{ color: "var(--text)" }}>
          About TruthLens
        </h1>
        <p className="max-w-xl mx-auto text-lg leading-relaxed" style={{ color: "var(--text-muted)" }}>
          An end-to-end AI system for detecting misinformation using transformer neural networks,
          built with modern full-stack technologies.
        </p>
      </div>

      {/* How it works */}
      <section className="mb-16">
        <h2 className="font-display font-bold text-3xl mb-8" style={{ color: "var(--text)" }}>
          How It Works
        </h2>
        <div className="space-y-4">
          {MODEL_STEPS.map((step) => (
            <div
              key={step.step}
              className="flex items-start gap-5 p-5 rounded-xl border"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <span
                className="font-mono font-bold text-sm shrink-0 mt-0.5"
                style={{ color: "var(--accent)" }}
              >
                {step.step}
              </span>
              <div>
                <h3 className="font-display font-semibold mb-1" style={{ color: "var(--text)" }}>
                  {step.title}
                </h3>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="mb-16">
        <h2 className="font-display font-bold text-3xl mb-8" style={{ color: "var(--text)" }}>
          Technology Stack
        </h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {STACK.map((item) => (
            <div
              key={item.title}
              className="card"
              style={{ background: "var(--surface)" }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${item.color}20` }}
                >
                  <item.icon size={18} color={item.color} />
                </div>
                <h3 className="font-display font-semibold" style={{ color: "var(--text)" }}>
                  {item.title}
                </h3>
              </div>
              <ul className="space-y-1.5">
                {item.items.map((point) => (
                  <li
                    key={point}
                    className="text-sm flex items-start gap-2"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ background: item.color }}
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Model training */}
      <section className="mb-16">
        <h2 className="font-display font-bold text-3xl mb-6" style={{ color: "var(--text)" }}>
          Model Training
        </h2>
        <div className="card" style={{ background: "var(--surface)" }}>
          <div className="space-y-4 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            <p>
              The model is fine-tuned from <code style={{ color: "var(--accent)" }}>distilbert-base-uncased</code> on
              the <strong style={{ color: "var(--text)" }}>LIAR dataset</strong> (12.8K labeled statements from PolitiFact)
              and the <strong style={{ color: "var(--text)" }}>Kaggle Fake News dataset</strong> (45K+ labeled articles).
            </p>
            <p>
              Training was done with HuggingFace Transformers using a learning rate of 2e-5,
              batch size of 32, and 3 epochs. The model achieves approximately 94% accuracy on the test split.
            </p>
            <div
              className="p-4 rounded-xl font-mono text-xs"
              style={{ background: "var(--surface2)", color: "#a5bafd" }}
            >
              <div># Training command</div>
              <div>python model/training/train.py \</div>
              <div className="pl-4">--model distilbert-base-uncased \</div>
              <div className="pl-4">--dataset liar+kaggle \</div>
              <div className="pl-4">--epochs 3 \</div>
              <div className="pl-4">--output ./model/saved_model</div>
            </div>
          </div>
        </div>
      </section>

      {/* Project structure */}
      <section>
        <h2 className="font-display font-bold text-3xl mb-6" style={{ color: "var(--text)" }}>
          Project Structure
        </h2>
        <div
          className="card font-mono text-xs leading-loose overflow-auto"
          style={{ background: "var(--surface2)", color: "var(--text-muted)" }}
        >
          <pre>{`fake-news-detector/
├── frontend/               # React + Vite + Tailwind
│   ├── src/
│   │   ├── pages/         # Home, Detection, Result, History, About
│   │   ├── components/    # Navbar, shared UI
│   │   └── utils/         # API client
│   └── package.json
│
├── backend/               # FastAPI Python
│   ├── main.py            # App entry point
│   ├── routers/           # predict, history, health
│   ├── services/          # predictor, url_scraper, highlight
│   ├── middleware/        # rate_limiter
│   ├── database/          # MongoDB connection + models
│   ├── Dockerfile
│   └── requirements.txt
│
├── model/                 # ML model
│   ├── training/          # Training scripts
│   └── saved_model/       # Fine-tuned DistilBERT weights
│
├── docker-compose.yml     # Full stack deployment
└── README.md`}</pre>
        </div>
      </section>
    </div>
  );
}
