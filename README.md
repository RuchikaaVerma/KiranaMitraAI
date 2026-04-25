# KiranaMitra AI 🏪⚡
**Agentic AI Video Onboarding + Remote Cash Flow Underwriting for Kirana Stores**  
*Built for TenzorX 2026 Hackathon | Powered by Poonawalla Fincorp Shopkeeper Loan*

---

## 🎯 Problem
Poonawalla Fincorp launched Shopkeeper Loan (up to ₹10 Lakh at 18% p.a.) in April 2025.  
Millions of kirana stores can't get loans because:
- No formal credit history / GST returns  
- Manual onboarding takes 7–15 days  
- No way to assess real business health remotely

## 💡 Solution
KiranaMitra AI converts a **2-minute video call + 3–5 shop photos** into an **instant, explainable credit decision** in under 90 seconds.

---

## 🏗️ Architecture

```
Store Owner (Mobile/Web)
       ↓
Next.js 15 Frontend
       ↓
FastAPI Backend (Python)
   ├── LangGraph Agent (Hinglish conversational AI)
   ├── KiranaVision Engine (OpenCV + YOLOv8)
   ├── Geo Intelligence (Google Maps API)
   └── LightGBM Credit Engine (SHAP explainability)
       ↓
Instant Risk Score + Loan Offer (< 90 seconds)
```

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, Tailwind CSS, React |
| Backend | FastAPI (Python), WebSocket |
| AI Agent | LangGraph + OpenAI (Hinglish) |
| Computer Vision | OpenCV + YOLOv8 (ultralytics) |
| Credit Engine | LightGBM + SHAP |
| Geo Intelligence | Google Maps API |
| Database | Supabase (PostgreSQL) |
| Cache | Redis (Upstash) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Git

### 1. Clone & Setup

```bash
git clone <repo>
cd kirana-mitra
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys

python -m uvicorn app.main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API Docs: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
# .env.local already has NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Frontend runs at: http://localhost:3000

### 4. Docker (Full Stack)

```bash
# From root directory:
cp backend/.env.example backend/.env
# Edit backend/.env

docker-compose up --build
```

---

## 📁 Project Structure

```
kirana-mitra/
├── frontend/                    # Next.js 15
│   └── src/app/
│       ├── page.tsx             # Landing page
│       ├── onboarding/page.tsx  # AI onboarding flow
│       ├── admin/page.tsx       # Admin dashboard
│       └── demo/page.tsx        # Live demo
│
├── backend/                     # FastAPI
│   └── app/
│       ├── main.py              # FastAPI entry point
│       ├── agents/              # LangGraph AI agent
│       │   └── kirana_agent.py
│       ├── vision/              # OpenCV + YOLOv8
│       │   └── kirana_vision.py
│       ├── geo/                 # Google Maps intelligence
│       │   └── geo_intelligence.py
│       ├── ml/                  # LightGBM credit engine
│       │   └── credit_engine.py
│       └── routers/             # API endpoints
│           ├── onboarding.py
│           ├── vision.py
│           ├── geo.py
│           ├── underwriting.py
│           └── applications.py
│
├── docker-compose.yml
└── README.md
```

---

## 🔑 API Keys Required

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| OpenAI | AI Agent responses | Limited |
| Google Maps | Geocoding + Places | $200/month |
| Supabase | Database | 500MB free |
| Roboflow | YOLO model hosting | 1000 req/month |

> **For hackathon demo**: All modules have built-in mock fallbacks — no API keys required to run!

---

## 🎬 Demo Flow

1. 🙏 Owner visits app → clicks **"Talk to KiranaMitra"**  
2. 🤖 AI greets in Hindi: *"Namaste! Aapki dukaan ki photo dikhao..."*  
3. 📸 Owner uploads 2-3 shop photos  
4. 🔍 OpenCV + YOLOv8 detects: "47 rice bags, 28 dal packets, 15 oil bottles..."  
5. 📍 Geo score computed: Mumbai location = 73.5/100  
6. ⚡ LightGBM scores: **Credit Score: 76.2/100**  
7. 💰 Result: **"₹7,50,000 loan approved at 18% p.a. — 67 seconds"** 🎉  

---

## 📊 Business Impact

- Onboarding time: 7–15 days → **90 seconds**
- Approval rate: 3–4× higher with vision-based assessment  
- Zero paperwork, zero branch visits  
- Full explainability (SHAP) for every decision

---

## 🏆 TenzorX 2026

This project is built for the TenzorX 2026 Hackathon track focused on **Poonawalla Fincorp's Shopkeeper Loan** product.

**Judging criteria alignment:**
- ✅ Innovation: First Agentic AI + Computer Vision credit underwriting for kirana  
- ✅ Technical depth: OpenCV + YOLOv8 + LangGraph + LightGBM  
- ✅ Business impact: Directly scales Poonawalla's new loan product  
- ✅ Demo-ability: Full working demo in 2 minutes  
- ✅ Explainability: SHAP explanations + natural language in Hindi  

---

*Built with ❤️ using OpenCV • YOLOv8 • LangGraph • LightGBM • Google Maps*
