# 🌸 FloraMind — The Adaptive Wellness Calendar for Every Woman

> *An AI calendar that thinks like a woman's body — scheduling her week around her cycle, stress patterns, and emotional state, with a voice-first health companion that listens before it diagnoses.*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![FOSS Compliant](https://img.shields.io/badge/FOSS-Compliant-brightgreen)](LICENSE)
[![HackHerThon 2026](https://img.shields.io/badge/HackHerThon-2026-purple)](https://wicscon.org)

---

## The Problem

Millions of women — especially those without access to quality healthcare or digital literacy — are ignored by every productivity and health app on the market. Their calendars don't know they're on day 2 of their period. Their doctors don't have 10 minutes to listen. Existing apps were built for men in offices, not women managing homes, jobs, health, and family simultaneously.

**FloraMind fixes this.**

---

## What It Does

### 1. Adaptive Cycle-Aware Calendar
- Learns a woman's weekly emotional rhythm (Monday stress, mid-week dip, weekend recovery)
- Syncs with her menstrual cycle to auto-adjust task load
- Lighter tasks on heavy flow days, important meetings during high-energy phases
- Gentle voice reminders in simple language — no jargon

### 2. Voice Doctor (Voice-First Health Companion)
- Speak symptoms out loud — no typing, no forms
- AI analyzes **what** you say (symptoms) AND **how** you say it (speech pace, hesitation, emotional tone)
- Immediate first aid guidance
- Intelligent follow-up questions
- Flags when you need a real doctor and helps you find one nearby

---

## Who It's For

FloraMind is designed for a woman who:
- Cannot afford a doctor or therapist
- Has never downloaded a health app
- Prefers speaking to typing
- Lives in a tier-2 or tier-3 city
- Manages health, work, and family simultaneously

---

## Tech Stack (100% Open Source)

| Component | Technology | License |
|---|---|---|
| Frontend | React.js + FullCalendar.js | MIT |
| Voice Input | Whisper.cpp (self-hosted) | MIT |
| AI Diagnosis | Ollama + LLaMA 3 (local) | MIT / Community |
| Speech Emotion | SpeechBrain | Apache 2.0 |
| Backend | FastAPI (Python) | MIT |
| Database | SQLite | Public Domain |
| Health Data | MIMIC-IV + Open Kaggle Datasets | Open Access |

---

## Project Structure

```
floramind/
├── frontend/              # React.js UI
│   ├── src/
│   │   ├── components/
│   │   │   ├── Calendar.jsx        # Cycle-aware adaptive calendar
│   │   │   ├── VoiceDoctor.jsx     # Voice symptom intake UI
│   │   │   ├── MoodTracker.jsx     # Daily emotional check-in
│   │   │   └── Dashboard.jsx       # Main dashboard
│   │   ├── App.jsx
│   │   └── index.js
│   └── public/
├── backend/               # FastAPI Python backend
│   ├── main.py            # App entry point
│   ├── routes/
│   │   ├── calendar.py    # Calendar API endpoints
│   │   ├── voice.py       # Voice processing endpoints
│   │   └── health.py      # Health diagnosis endpoints
│   ├── models/
│   │   ├── cycle_model.py # Menstrual cycle logic
│   │   └── emotion_model.py # Speech emotion analysis
│   └── requirements.txt
├── docs/
│   └── solution.pdf       # Hackathon submission PDF
├── LICENSE                # MIT License
├── CONTRIBUTING.md        # Community contribution guide
└── README.md
```

---

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Voice Model (Whisper.cpp)
```bash
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp && make
bash ./models/download-ggml-model.sh base
```

---

## Open Source Compliance

- **License:** MIT (see [LICENSE](LICENSE))
- **All dependencies:** Open source (see table above)
- **Code:** Publicly accessible on GitHub
- **Contributions:** Welcome! See [CONTRIBUTING.md](CONTRIBUTING.md)

All tools and libraries used are fully open source. No proprietary APIs are required to run FloraMind.

---

## Impact

FloraMind doesn't make a rich woman's life more convenient. It gives a woman who can't afford a therapist or a gynecologist **a voice — literally.**

If it reaches 10,000 women in its first year, it could:
- Prevent missed diagnoses
- Reduce burnout from poor scheduling during painful health episodes
- Give back hours lost to emotional labor and self-management

---

## Contributing

We welcome contributions from everyone! Please read [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

---

## License

MIT License — see [LICENSE](LICENSE) for full details.

---

*Built for HackHerThon 2026 — WiCSCon Women in Tech Hackathon, Ashoka University*
