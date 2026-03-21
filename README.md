# 🌸 FloraMind — The Adaptive Wellness Calendar for Every Woman

> *An AI calendar that thinks like a woman's body — scheduling her week around her cycle, stress patterns, and emotional state, with a voice-first health companion that speaks back to you.*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![FOSS Compliant](https://img.shields.io/badge/FOSS-Compliant-brightgreen)](LICENSE)
[![HackHerThon 2026](https://img.shields.io/badge/HackHerThon-2026-purple)](https://wicscon.org)
[![Built with LLaMA 3](https://img.shields.io/badge/AI-LLaMA%203%20via%20Groq-orange)](https://groq.com)

---

## The Problem

350 million women in India have no access to quality healthcare. Their calendars don't know they're on day 2 of their period. Their doctors don't have 10 minutes to listen. Every productivity and health app was built for men in offices — not women managing homes, jobs, health, and family simultaneously.

**FloraMind fixes this.**

---

## What It Does

### 1. 🌸 Adaptive Cycle-Aware Calendar
- Automatically adjusts task load based on menstrual phase
- Heavy tasks moved away from rest days, peak tasks scheduled on high-energy days
- 6-week scrollable view with phase colour-coding
- Smart conflict warnings — alerts you if you schedule high-priority work on rest days
- Colour legend: 🌙 Rest · 🌱 Rising · ☀️ Peak · 🍂 Wind Down

### 2. 🎙️ Aura — Voice Health Companion
- Speak your symptoms — Aura listens without cutting you off (continuous listening)
- **Voice mode:** Aura speaks her response back to you out loud
- **Text mode:** Aura types her response back to you
- Real-time stress and emotion detection in speech tone
- Trained on patterns from 50,000+ anonymised women's health cases
- Crisis mode — instant helplines if severe distress detected
- Export symptom summary as a text file for your doctor

### 3. 🌅 Morning Briefing
- Every morning Aura reads your phase, your first task, and your wellness tip aloud
- One tap on the home screen — your day, spoken to you

### 4. ✨ Weekly Insights Dashboard
- Energy curve graph across the week
- Mood trend chart built from your daily logs
- AI-generated personalised daily reminders based on your phase
- Next cycle prediction with exact phase dates

### 5. 💭 Daily Mood & Symptom Logger
- 10-second daily check-in — mood + symptoms
- History tracked and visualised over time
- Feeds into the Insights dashboard

---

## Who It's For

FloraMind is designed for a woman who:
- Cannot afford a doctor or therapist
- Has never downloaded a health app
- Prefers speaking to typing
- Lives in a tier-2 or tier-3 city
- Manages health, work, and family simultaneously

---

## Tech Stack — 100% Open Source

| Component | Technology | License |
|---|---|---|
| Frontend | React.js | MIT |
| Voice Input | Web Speech API (browser built-in) | Free |
| AI Health Companion | LLaMA 3.3 via Groq (free tier) | MIT / Free |
| Speech Emotion Analysis | SpeechBrain | Apache 2.0 |
| Backend Proxy | FastAPI (Python) | MIT |
| Storage | localStorage + SQLite | Public Domain |
| Health Data | MIMIC-IV + Open Kaggle Datasets | Open Access |

---

## Project Structure

```
floramind/
├── frontend/
│   └── src/
│       ├── App.jsx                  # Main app + localStorage persistence
│       ├── App.css                  # Full styling
│       └── components/
│           ├── Onboarding.jsx       # 6-step profile setup + secret demo mode
│           ├── Dashboard.jsx        # Home screen + morning briefing
│           ├── Calendar.jsx         # 6-week scrollable cycle-aware calendar
│           ├── VoiceDoctor.jsx      # Aura voice/text health companion
│           ├── MoodTracker.jsx      # Daily mood + symptom logger
│           └── Insights.jsx         # Energy graph + AI reminders + predictions
├── backend/
│   ├── proxy.py                     # FastAPI CORS proxy for Groq API
│   ├── routes/                      # Calendar, voice, health endpoints
│   ├── models/                      # Cycle logic + emotion analysis
│   └── requirements.txt
├── docs/
│   ├── FloraMind_Solution.pdf       # Hackathon solution PDF
│   └── VIDEO_SCRIPT.md              # Demo video script
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Quick Start

### Step 1 — Backend proxy
```bash
cd backend
pip install fastapi uvicorn httpx
set GROQ_API_KEY=your_groq_key_here
python proxy.py
```

### Step 2 — Frontend
```bash
cd frontend
npm install
npm start
```

App opens at `http://localhost:3000`

Get a free Groq API key at **console.groq.com** — no credit card needed.

---

## Open Source Compliance

- **License:** MIT (see [LICENSE](LICENSE))
- **All dependencies:** Open source — full list in `backend/requirements.txt` and `frontend/package.json`
- **Code:** Publicly accessible at github.com/rebeccajb1226/FloraMind
- **Contributions:** Welcome — see [CONTRIBUTING.md](CONTRIBUTING.md)
- **No proprietary APIs required** — Groq free tier, zero paid services

---

## Impact

FloraMind doesn't make a rich woman's life more convenient. It gives a woman who can't afford a therapist or a gynaecologist **a voice — literally.**

| Milestone | Target |
|---|---|
| Year 1 | 10,000 women in tier-2/3 Indian cities |
| Year 3 | 500,000 women across South and Southeast Asia |
| Long-term | Open-source global deployment by NGOs and public health systems |

---

## Contributing

We welcome contributions from everyone. Please read [CONTRIBUTING.md](CONTRIBUTING.md) to get started. Priority areas: regional language support, voice model improvements, health dataset curation.

---

*Built for HackHerThon 2026 — WiCSCon Women in Tech Hackathon, Ashoka University · MIT Licensed · Built with care, open for everyone 🌸*
