<div align="center">

<img src="https://raw.githubusercontent.com/iprasuk/PawPilot/main/docs/architecture.png" alt="PawPilot Architecture" width="720"/>

# 🐾 PawPilot — AI Animal Rescue OS

**A production-grade, AI-powered multi-agent operating system built for animal rescue NGOs.**  
PawPilot automates the entire rescue-to-adoption pipeline: from incident triage and volunteer dispatch, to AI-guided adoption counseling and human-in-the-loop approvals.

[![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Google Gemini](https://img.shields.io/badge/Gemini-AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

</div>

---

## 📖 About PawPilot

PawPilot is a full-stack AI platform designed to solve the operational chaos that animal rescue NGOs face daily. Traditional NGOs rely on WhatsApp groups, spreadsheets, and manual follow-ups to manage rescues — leading to delays, missed medical treatments, and poor adoption outcomes.

PawPilot replaces this fragmented approach with a **coordinated multi-agent AI system** that orchestrates every step of the animal rescue and adoption lifecycle in real-time.

> **Built for the 5-Day AI Agents Vibe Coding intensive by Prasuk Goyal.**

---

## 🤖 Multi-Agent Architecture

<div align="center">
<img src="https://raw.githubusercontent.com/iprasuk/PawPilot/main/docs/architecture.png" alt="PawPilot Multi-Agent Architecture" width="800"/>
</div>

PawPilot is powered by **9 specialized AI Agents**, each responsible for a distinct stage of the rescue pipeline:

| Agent | Role | Powered By |
|---|---|---|
| 🚨 **Intake Agent** | Processes incident reports, detects duplicates, estimates urgency | Gemini 1.5 Flash |
| 🔬 **Visual Triage Agent** | Analyzes animal photos for injuries, breed, condition | Gemini Vision |
| 🚗 **Volunteer Dispatch Agent** | Assigns nearest available volunteer using workload scoring | Rule-based + AI scoring |
| 🔍 **Matching Agent** | Scores adopter-animal compatibility against 8 criteria | Gemini + Heuristic |
| 💬 **Counseling Agent** | Conducts live interactive pre-screening interview chat | Gemini structured output |
| 🏠 **Home Verification Agent** | Processes inspector checklists and generates risk reports | Rule-based |
| 👤 **Follow-Up Agent** | Sends automated post-adoption check-in reminders | Scheduled task |
| 📊 **Analytics Agent** | Aggregates dashboard metrics and agent execution logs | DB aggregation |
| 🛡️ **Human-in-the-Loop** | Enforces mandatory supervisor approval on critical decisions | Hard gate logic |

---

## 🔄 Adoption Journey Workflow

<div align="center">
<img src="https://raw.githubusercontent.com/iprasuk/PawPilot/main/docs/adoption_workflow.png" alt="PawPilot Adoption Workflow" width="800"/>
</div>

The complete end-to-end journey from a stray animal being spotted to a verified adoption:

```
[Incident Report]  →  [AI Intake + Triage]  →  [Volunteer Dispatched]
        ↓
[Animal Catalogued]  →  [Adopter Applies]  →  [AI Counseling Interview]
        ↓
[Home Verification]  →  [Human Approval Gate]  →  [Adoption Approved ✅]
        ↓
                    [Post-Adoption Follow-Up]
```

---

## ✨ Key Features

### 🧠 AI-Powered Intelligence
- **Gemini Structured Outputs** — All AI agents use Pydantic schemas with `response_schema` for 100% reliable JSON parsing
- **Mock fallback system** — Fully functional without an API key using dynamic mock state machines
- **Visual triage** — Image-based medical assessment using Gemini Vision multimodal API

### 💬 Interactive Adoption Counselor
- Real-time AI chat interface with 3-column premium layout
- **Pet profile card** — Shows breed, age, apartment suitability, and matching rationale
- **Live diagnostic gauges** — Radial SVG suitability & risk score gauges that animate with each message
- **Suggested responses** — AI-generated pre-fill buttons that adapt to conversation context
- **Strengths & warning flags** — Tagged cards identify positive signals and risk factors

### 📊 NGO Command Center
- Live dashboard with 8 real-time KPI metrics
- Interactive SVG rescue map with animated vehicle routing simulation
- Volunteer workload heatbars
- Full system audit trail

### 🔐 Human-in-the-Loop Security
- Hard approval gates enforced on the backend (not just frontend)
- Role-based access: `NGO Admin`, `Adoption Counselor`, `Volunteer`, `Guest`
- Home inspection verification checklist before adoption can be approved
- All decisions are logged to an immutable audit trail

### 🎨 Premium Design System
- Dark cosmos backdrop (`#060814`) with animated 40px blueprint mesh grid
- Two slow-drifting ambient orbs (indigo top-left, emerald bottom-right)
- Elevated glassmorphism cards: `rgba(10,15,30,0.55)` + `blur(20px)` + micro-hover glow
- Apple/Vercel-level typography with gradient clip-text headers

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, TailwindCSS v4, Lucide Icons |
| **Backend** | Python 3.13, FastAPI, SQLAlchemy, Pydantic v2 |
| **Database** | SQLite (dev) / PostgreSQL (prod via Docker) |
| **AI** | Google Gemini 1.5 Flash, Pydantic Structured Outputs |
| **Auth** | JWT (python-jose), bcrypt password hashing |
| **Deployment** | Docker, Docker Compose |

---

## 📁 Project Structure

```
PawPilot/
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   └── engine.py          # All 9 AI agents (Gemini + mock fallback)
│   │   ├── routers/
│   │   │   ├── adoptions.py       # Adoption + counseling endpoints
│   │   │   ├── analytics.py       # Dashboard stats + audit logs
│   │   │   ├── animals.py         # Animal catalog + intake
│   │   │   ├── auth.py            # JWT login/register/profile
│   │   │   └── reports.py         # Incident reporting
│   │   ├── core/
│   │   │   ├── config.py          # Environment settings
│   │   │   ├── database.py        # SQLAlchemy session
│   │   │   └── security.py        # JWT + password utils
│   │   ├── models.py              # SQLAlchemy ORM models
│   │   ├── schemas.py             # Pydantic request/response schemas
│   │   └── main.py                # FastAPI app entrypoint
│   ├── seed.py                    # Demo data seeder
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.tsx      # NGO Command Center + live map
│       │   ├── Reporting.tsx      # Incident report form
│       │   ├── Animals.tsx        # Animal catalog + adoption application
│       │   ├── Counseling.tsx     # 3-column AI counselor chat
│       │   ├── Analytics.tsx      # Agent observability dashboard
│       │   ├── AdminLogs.tsx      # Decisions queue + audit logs
│       │   └── Login.tsx          # Auth with demo quick-login buttons
│       ├── components/
│       │   └── Navigation.tsx     # Premium glassmorphism sidebar
│       ├── App.tsx                # Root layout with ambient canvas
│       └── index.css              # Design system tokens + glass utilities
│
├── docs/
│   ├── architecture.png           # Multi-agent architecture diagram
│   └── adoption_workflow.png      # End-to-end adoption journey diagram
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- (Optional) `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey)

### Option A: Local Development

#### 1. Backend

```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Set Gemini API key
echo "GEMINI_API_KEY=your_key_here" > .env

# Seed the database with demo data
python seed.py

# Start FastAPI dev server
uvicorn app.main:app --reload --port 8000
```
*API docs available at: http://localhost:8000/docs*

#### 2. Frontend

```bash
# In a new terminal
cd frontend

# Install npm packages
npm install

# Start Vite dev server
npm run dev
```
*Dashboard live at: http://localhost:5174*

### Option B: Docker Compose

```bash
# Build and launch full stack
docker-compose up --build
```
*Frontend: http://localhost:80 | API: http://localhost:8000*

---

## 🔐 Demo Credentials

All accounts use password: **`password`**

| Role | Email | Access |
|---|---|---|
| 🛡️ **NGO Admin** | `admin@pawpilot.org` | Full system access |
| 🛡️ **NGO Admin (Demo)** | `prasuk@pawpilot.org` | Full system — Prasuk Goyal |
| 💬 **Adoption Counselor** | `counselor@pawpilot.org` | Admin Logs + Counseling |
| 🚗 **Volunteer** | `sunita@pawpilot.org` | Dashboard + Reports |
| 🐾 **Adopter (Demo)** | `prasuk.adopter@gmail.com` | Animals + Counseling |
| 🐾 **Adopter Guest** | `adopter@gmail.com` | Animals + Counseling |

---

## 🌐 API Reference

The FastAPI backend auto-generates interactive docs. Key endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/login` | JWT authentication |
| `GET` | `/api/v1/animals/` | List all animals in shelter |
| `POST` | `/api/v1/animals/{id}/adopt` | Submit adoption application |
| `POST` | `/api/v1/adoptions/{id}/counseling/chat` | Send message to AI counselor |
| `GET` | `/api/v1/analytics/dashboard-stats` | Real-time NGO KPIs |
| `GET` | `/api/v1/analytics/audit` | Full system audit log |
| `POST` | `/api/v1/reports/` | Submit incident report (triggers AI Intake Agent) |

Full interactive documentation: **http://localhost:8000/docs**

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

**Built with ❤️ by [Prasuk Goyal](https://github.com/iprasuk)**  
*Bhopal, India*

⭐ Star this repo if PawPilot inspires you!

</div>
