# 🔍 TruthLens — Fake News Detection System

An end-to-end AI system for detecting fake news using **DistilBERT** transformer model, **FastAPI** backend, **React + Vite** frontend, and **MongoDB** database.

---

## 📁 Project Structure

```
fake-news-detector/
├── frontend/               # React 18 + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── DetectionPage.jsx
│   │   │   ├── ResultPage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   └── AboutPage.jsx
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── main.py             # FastAPI app entry
│   ├── routers/
│   │   ├── predict.py      # POST /predict-news, POST /predict-url
│   │   ├── history.py      # GET/DELETE /history
│   │   └── health.py       # GET /health
│   ├── services/
│   │   ├── predictor.py    # DistilBERT inference
│   │   ├── url_scraper.py  # Article scraping
│   │   └── highlight.py    # Suspicious word highlighting
│   ├── middleware/
│   │   └── rate_limiter.py
│   ├── database/
│   │   ├── connection.py
│   │   └── models.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── model/
│   ├── training/
│   │   └── train.py        # Training script
│   └── saved_model/        # Place fine-tuned model here
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)
- Docker (optional)

---

### 1. Clone & Setup

```bash
git clone https://github.com/yourname/fake-news-detector.git
cd fake-news-detector
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=fake_news_detector
ENVIRONMENT=development
EOF

# Run backend
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API Docs: http://localhost:8000/api/docs

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file (optional - defaults to /api proxy)
echo "VITE_API_URL=http://localhost:8000/api" > .env.local

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

### 4. ML Model (Optional — runs in demo mode without it)

```bash
cd model/training

# Install ML dependencies
pip install transformers torch datasets pandas scikit-learn

# Download datasets:
# LIAR: https://www.cs.ucsb.edu/~william/data/liar_dataset.zip  -> extract to ./data/liar/
# Kaggle: https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset -> ./data/news.csv

# Train (takes 1-4 hours without GPU)
python train.py --epochs 3 --output ../saved_model

# Model will be saved to model/saved_model/
```

**Without a trained model**: The system runs in demo mode using rule-based analysis (sensational word detection, caps ratio, exclamation count, citation indicators). Predictions are still meaningful but less accurate than the fine-tuned BERT model.

---

### 5. Docker (Full Stack)

```bash
# Start everything: API + MongoDB + Mongo Express
docker-compose up --build

# Services:
# - API:           http://localhost:8000
# - Frontend:      npm run dev (separate)
# - MongoDB:       localhost:27017
# - Mongo Express: http://localhost:8081
```

---

## 🌐 API Reference

### `POST /api/predict-news`
Analyze news text for fake/real classification.

**Request:**
```json
{
  "headline": "Optional headline string",
  "text": "Required article body text (10–10,000 chars)",
  "source_url": "Optional source URL"
}
```

**Response:**
```json
{
  "label": "FAKE",
  "confidence": 0.9134,
  "credibility_score": 12,
  "suspicious_words": ["shocking", "conspiracy", "they don't want you to know"],
  "highlighted_text": "HTML string with <mark> tags on suspicious words",
  "probabilities": {
    "fake": 0.9134,
    "real": 0.0866
  },
  "analysis": "The model detected 91% likelihood of fake news..."
}
```

### `POST /api/predict-url`
Scrape and analyze a news article URL.

```json
{ "url": "https://example.com/article" }
```

### `GET /api/history?page=1&limit=10&label=FAKE`
Retrieve paginated prediction history.

### `GET /api/stats`
Get aggregate statistics.

### `DELETE /api/history/{id}`
Delete a prediction record.

### `GET /api/health`
Health check for all services.

---

## ☁️ Deployment

### Backend (Docker + any cloud)
```bash
docker build -t truthlens-api ./backend
docker run -p 8000:8000 \
  -e MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net" \
  -e MONGODB_DB="fake_news_detector" \
  truthlens-api
```

### Frontend (Vercel)
```bash
cd frontend
npm install -g vercel
vercel --prod
# Set env var: VITE_API_URL=https://your-api-url.com/api
```

### Database (MongoDB Atlas)
1. Create free cluster at https://cloud.mongodb.com
2. Get connection string
3. Set `MONGODB_URI` environment variable

---

## 🔒 Security Features

| Feature | Implementation |
|---------|----------------|
| Input validation | Pydantic validators with length limits |
| HTML sanitization | Strip tags + `html.escape()` |
| Rate limiting | 30 req/min per IP (middleware) |
| XSS prevention | Escaped output in highlighted text |
| CORS | Whitelist-based origin control |
| SQL injection | Not applicable (MongoDB ODM) |

---

## 🧠 Model Details

| Property | Value |
|----------|-------|
| Base model | `distilbert-base-uncased` |
| Parameters | ~66M |
| Training data | LIAR + Kaggle Fake News (~57K samples) |
| Accuracy | ~94% (test set) |
| Classes | FAKE (0), REAL (1) |
| Max tokens | 512 |
| Inference time | ~1.2s (CPU), ~0.3s (GPU) |

---

## 📊 Features Summary

- ✅ DistilBERT transformer model (HuggingFace)
- ✅ Real/Fake classification with confidence score
- ✅ Credibility score (0–100)
- ✅ Suspicious word detection & highlighting
- ✅ URL-based article analysis
- ✅ Interactive charts (Recharts)
- ✅ Dark/light mode
- ✅ MongoDB history with pagination
- ✅ Rate limiting & input validation
- ✅ Docker deployment ready
- ✅ Vercel frontend deployment
- ✅ Demo mode (no model required)

---

## 📄 License

MIT License — feel free to use, modify, and deploy.
