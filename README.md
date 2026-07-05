# PawPilot 🐾 (NGO Rescue OS)

PawPilot is a production-quality, AI-powered multi-agent operating system designed for animal rescue NGOs. It coordinates incident reporting, triage classification, volunteer route assignments, adoption screening interviews, home verifications, and post-adoption follow-ups.

---

## 🚀 Key Features

* **Multi-Agent Orchestration Layer**: Incorporates specialized AI Agents (Intake, Image, Triage, Volunteer Assignment, Matching, Counseling, Home Verification, Follow-up, and Analytics Agents).
* **AI Incident Intake**: Instantly triages description details and images, recommends priority, checks for duplicates, and generates rescue plans.
* **Proximity Volunteer Dispatcher**: Evaluates volunteer availability, distance vectors, and concurrent workloads to delegate assignments.
* **Adoption Counselor Chatbot**: Conducts interactive adopter pre-screenings, grades suitability and risk metrics in real-time, and flags warning indicators.
* **Human-In-The-Loop Security**: Enforces hard supervisor authorization approvals for critical operations (approvals, rejections, deletes).
* **Observability Dashboard**: Logs agent inputs, structured outputs, prompt token exchanges, and latencies.

---

## 🛠 Tech Stack

* **Frontend**: React, TypeScript, TailwindCSS (v4), Framer Motion, React Router, Lucide Icons
* **Backend**: Python (3.13), FastAPI, SQLAlchemy
* **Database**: PostgreSQL (with local SQLite developer flexibility)
* **AI Pipelines**: Google Gemini API, Custom Multi-Agent routing
* **Deployment**: Docker, Docker Compose

---

## 📁 Project Structure

```
First project/
├── backend/
│   ├── app/
│   │   ├── core/           # DB setup, security guards, settings config
│   │   ├── models.py       # SQLAlchemy Database models (User, Animal, etc.)
│   │   ├── schemas.py      # Pydantic validation schemas
│   │   ├── routers/        # FastAPI endpoints (Auth, Reports, Adoptions)
│   │   └── agents/         # Multi-Agent engine (Prompts, decision systems)
│   ├── seed.py             # Realistic database seed populations
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Navigation bar, badges, lists
│   │   ├── pages/          # Dashboard, Incident Triage, Catalog, Chat screen, Traces
│   │   ├── App.tsx         # Routing, profile session cache
│   │   └── index.css       # Tailwind CSS v4 custom theme styles
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml      # Service orchestration
```

---

## 📦 Quick Start

### Option A: Local Run (Recommended for Speed)

#### 1. Setup Backend
1. Open a terminal and navigate to the backend:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   export PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1
   pip install -r requirements.txt
   ```
4. Seed mock databases with accounts and records:
   ```bash
   PYTHONPATH=.. python3 seed.py
   ```
5. Start backend dev server:
   ```bash
   uvicorn app.main:app --reload
   ```
   *FastAPI docs will be live at: [http://localhost:8000/docs](http://localhost:8000/docs)*

#### 2. Setup Frontend
1. Open another terminal in the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm modules:
   ```bash
   npm install
   ```
3. Run Vite dev server:
   ```bash
   npm run dev
   ```
   *Dashboard UI will be live at: [http://localhost:5173](http://localhost:5173)*

---

### Option B: Docker Compose

Build and launch the complete stack:
```bash
docker-compose up --build
```
*Frontend will be routed at: `http://localhost:80`*

---

## 🔐 Credentials for Demonstration

All seeded accounts have the password: `password`.

* **NGO Admin**: `admin@pawpilot.org`
* **Adoption Counselor**: `counselor@pawpilot.org`
* **Volunteer**: `sunita@pawpilot.org`
* **Adopter Guest**: `adopter@gmail.com`
