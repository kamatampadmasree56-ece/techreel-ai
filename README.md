# TechReel AI — Intelligent Interest Inference & Technology Recommendation Agent

> **Turn your scrolling habits into meaningful technology discovery.**
>
> TechReel AI demonstrates that AI recommendation agents do NOT need to rely on shallow keyword matching.
> It analyzes a student's Reel interaction history, infers broader underlying interests from topic + context + behavior,
> and recommends useful technology-related content.

---

## 🚀 Key Innovation: Beyond Keyword Matching

### The Problem
Students spend significant time scrolling short-form video content. Standard recommendation engines operate on surface-level keyword matching:

$$\text{Watched: "Java meme"} \longrightarrow \text{Recommended: "Another Java meme"} \quad \text{❌}$$

### Our AI Approach
TechReel AI evaluates multi-signal interaction data (watch %, likes, saves, replays, skip rates, context) across multiple Reels to infer **broader underlying domains**:

$$\text{Java Meme} + \text{Coding Interview} + \text{Software Engineer Lifestyle} + \text{Laptop Comparison} \longrightarrow \text{\textbf{Software Engineering Interest}} \quad \text{✅}$$

This produces recommendations such as **System Design (HLD)**, **Data Structures & Algorithms (DSA)**, and **Developer Productivity**.

---

## 🏗️ System Architecture

```mermaid
graph TB
    subgraph Frontend ["React 18 + Vite + TypeScript + Tailwind"]
        UI[Dashboard / Timeline / Interest Graph / Recommendation]
        ST[Zustand Store]
    end

    subgraph Backend ["FastAPI Python Backend"]
        API[API Router /analyze-and-recommend]
        IE[Interest Inference Engine]
        RE[Recommendation Scoring Engine]
        HF[Hype / Quality Filter]
        EE[Explanation Engine]
        AIP[AI Provider Abstraction]
    end

    UI -->|REST API| API
    API --> IE
    IE --> AIP
    AIP -->|Optional| LLM[External LLM API]
    AIP -->|Always Available| LOC[Local Semantic Engine]
    API --> RE
    RE --> HF
    RE --> EE
```

---

## 🧠 Core Features & Components

1. **Intelligent Interest Inference Engine**
   - Structured concept ontology mapping topics to parent concept domains.
   - Multi-signal behavioral scoring (watch %, likes, saves, replays, skip rates).
   - Cross-content relationship synthesis.

2. **Recommendation Scoring Model**
   - Configurable formula:
     $$\text{Score} = 0.30 \times \text{InterestMatch} + 0.20 \times \text{ContextFit} + 0.15 \times \text{TechRelevance} + 0.15 \times \text{EduValue} + 0.10 \times \text{CareerValue} + 0.10 \times \text{Engagement} - 0.20 \times \text{HypePenalty} - 0.10 \times \text{RepetitionPenalty}$$

3. **Hype / Quality Filter**
   - Weighted pattern detection against clickbait ("Learn in 1 day", "Guaranteed $200k job").
   - Quality anti-pattern rewards for deep dives and foundational content.

4. **Built-In Trap Demo Mode**
   - Special mode demonstrating the exact trap scenario: Java Meme + Coding Interview + SWE Lifestyle + Laptop Comparison $\longrightarrow$ Software Engineering (NOT just Java).

5. **Interactive Interest Graph**
   - Hierarchical node visualization powered by React Flow with real-time node inspection.

6. **30-Second Judge Presentation Demo**
   - Automated 6-step presentation mode for hackathon judges.

---

## 💻 Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Flow, Recharts, Framer Motion, Zustand, Lucide Icons
- **Backend**: Python 3.11+, FastAPI, Pydantic v2, uvicorn, pytest
- **AI Architecture**: LLM Provider + Local Semantic Engine (always works without API key)

---

## ⚡ Quick Start / Local Installation

### Prerequisites
- Node.js 18+
- Python 3.10+

### 1. Backend Setup
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
Backend will run at: `http://localhost:8000` (API Docs at `http://localhost:8000/docs`)

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will run at: `http://localhost:5173`

---

## 🧪 Running Backend Tests

```bash
cd backend
pytest tests/ -v
```

All 28 test cases cover health checks, demo data loading, semantic interest inference, hype filtering, recommendation scoring, and the built-in trap scenario.

---

## 📋 Environment Variables

### Backend (`backend/.env`)
```env
PORT=8000
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
AI_API_KEY=                     # Optional: OpenAI/Gemini key
AI_MODEL=gemini-1.5-flash        # Optional: Model name
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:8000
```

---

## 📄 License

MIT License — free for educational and hackathon usage.
