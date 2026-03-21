# 🌸 FloraMind — The Adaptive Wellness Companion for Every Woman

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
- **Task priority includes both physical AND mental strain** — a task marked "high mental strain" is automatically protected from rest-phase days, even if it is physically light

### 2. Voice Doctor — Aura
- Speak symptoms out loud — no typing, no forms
- AI analyses what you say (symptoms) AND how you say it (speech pace, hesitation, emotional tone)
- Immediate first aid guidance
- Asks one gentle follow-up question per message
- Speaks back to you in voice mode — a real two-way conversation
- Flags when you need a real doctor and helps you find one nearby
- Crisis mode with immediate helpline access

### 3. Mood & Symptom Foundation (First 60 Days)
FloraMind uses a **60-day mandatory onboarding period** for mood and symptom logging.

During the first two months of use, FloraMind gently prompts the user every day to log:
- Their mood (6 options from happy to sad)
- Any physical symptoms (cramps, headache, fatigue, bloating, etc.)
- Any mental symptoms (anxiety, brain fog, mood swings, irritability)

**Why this matters:** Two full menstrual cycles of data gives Aura a solid, personalised foundation to:
- Detect patterns unique to this woman (not generic averages)
- Predict which days she is likely to feel low before they arrive
- Generate reminders and calendar adjustments that are truly personal
- Distinguish her baseline from genuine health concerns

After 60 days, logging remains available but is no longer compulsory. The AI continues learning indefinitely.

### 4. Choose Your AI — Three LLM Options
FloraMind gives the user control over which AI model powers Aura:

| Model | Provider | Best For |
|---|---|---|
| **LLaMA 3.3 70B** | Groq (free) | Fast, warm responses — recommended for most users |
| **Mixtral 8x7B** | Groq (free) | More analytical — better for detailed symptom breakdowns |
| **Gemma 2 9B** | Groq (free) | Lightweight — faster on slow connections |

All three run on Groq's free tier. No paid subscription required. Users can switch models at any time from Settings.

### 5. Weekly Insights Dashboard
- Energy curve graph for the week
- Mood trend chart built from logged data
- AI-generated personalised daily reminders
- Next cycle phase prediction with dates
- Exportable symptom summary for doctor visits

---

## Task Priority System — Physical + Mental Strain

FloraMind is the first calendar to account for **cognitive and emotional load**, not just physical effort.

When adding a task, users rate two dimensions:

| Dimension | Examples |
|---|---|
| **Physical strain** | Gym session, moving furniture, long commute, cooking for many people |
| **Mental strain** | Presentation, difficult conversation, financial planning, studying, creative work under deadline |

The calendar then cross-references both with the current cycle phase:

- **Menstrual phase:** Low physical + low mental tasks only. High mental tasks flagged and suggested for follicular phase.
- **Follicular phase:** Medium-high mental tasks ideal. Good for learning, planning, creative work.
- **Ovulation phase:** Peak for both. High-stakes meetings, presentations, interviews — schedule here.
- **Luteal phase:** Detail-oriented mental work fine. High-pressure decisions flagged for rescheduling.

---

## Who It's For

FloraMind is designed for a woman who has never downloaded a health app in her life. Specifically:
- Women in low-income urban and semi-urban Indian households
- Women with limited education or low digital literacy
- Women who cannot afford regular medical consultations
- Women who self-diagnose on Google because doctors are expensive
- Working women who are burning out due to unmanaged health and invisible emotional labour

---

## Tech Stack (100% Open Source)

| Component | Technology | License |
|---|---|---|
| Frontend | React.js + FullCalendar.js | MIT |
| Voice Input | Web Speech API (browser built-in) | Free |
| AI Dialogue | LLaMA 3.3 / Mixtral / Gemma 2 via Groq | MIT / Free tier |
| Speech Emotion | SpeechBrain | Apache 2.0 |
| Backend | FastAPI (Python) | MIT |
| Database | localStorage + SQLite | Public Domain |
| Health Data | MIMIC-IV + Open Kaggle Datasets | Open Access |

---

## Project Structure

```
floramind/
├── frontend/              # React.js UI
│   ├── src/
│   │   ├── components/
│   │   │   ├── Calendar.jsx        # Cycle-aware adaptive calendar
│   │   │   ├── VoiceDoctor.jsx     # Aura — voice + text health companion
│   │   │   ├── MoodTracker.jsx     # Daily mood and symptom logger
│   │   │   ├── Dashboard.jsx       # Home screen with morning briefing
│   │   │   ├── Insights.jsx        # Energy graph, mood chart, AI reminders
│   │   │   └── Onboarding.jsx      # Profile setup
│   │   ├── App.jsx
│   │   └── App.css
│   └── public/
├── backend/               # FastAPI Python backend
│   ├── proxy.py           # CORS proxy — routes to Groq API
│   ├── routes/
│   └── models/
├── docs/
│   └── FloraMind_Solution.pdf
├── LICENSE                # MIT License
├── CONTRIBUTING.md
└── README.md
```

---

## Quick Start

### Step 1 — Backend proxy
```bash
cd backend
pip install fastapi uvicorn httpx
set GROQ_API_KEY=your_key_here   # Windows
export GROQ_API_KEY=your_key_here  # Mac/Linux
python proxy.py
```

### Step 2 — Frontend
```bash
cd frontend
npm install
npm start
```

Get a free Groq API key at **console.groq.com** — no credit card required.

---

## Key Features Summary

| Feature | Description |
|---|---|
| 🌙 Cycle-aware calendar | Auto-adjusts task load based on menstrual phase |
| 🎙️ Aura voice companion | Speaks and listens — two-way AI health conversation |
| 📊 Insights dashboard | Energy curve, mood graph, AI reminders, cycle prediction |
| 💭 60-day mood foundation | Builds a personalised health baseline over two cycles |
| 🧠 Mental + physical strain | Calendar accounts for cognitive load, not just physical effort |
| 🤖 Choose your AI | Switch between LLaMA 3.3, Mixtral, and Gemma 2 |
| 🆘 Crisis mode | Instant helpline access when distress is detected |
| 📋 Doctor export | One-tap symptom summary for medical appointments |
| 🔒 Privacy first | All data stored locally — nothing sent to servers |
| 🌍 FOSS | MIT licensed — free for any NGO or hospital to deploy |

---

## Open Source Compliance

- **License:** MIT (see [LICENSE](LICENSE))
- **All dependencies:** Open source (see table above)
- **Code:** Publicly accessible at github.com/rebeccajb1226/FloraMind
- **Contributions:** Welcome — see [CONTRIBUTING.md](CONTRIBUTING.md)

No proprietary APIs required. Groq free tier is sufficient for full functionality.

---

## Impact

FloraMind doesn't make a rich woman's life more convenient. It gives a woman who can't afford a therapist or a gynaecologist **a voice — literally.**

350 million women in India have no access to quality healthcare. FloraMind is built for them.

*Built with care. Open for everyone. 🌸*

---

*Built for HackHerThon 2026 — WiCSCon Women in Tech Hackathon, Ashoka University*
