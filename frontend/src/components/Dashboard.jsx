import { useState, useEffect } from "react";

const PHASE_LABELS = {
  menstrual: { emoji: "🌙", label: "Rest Phase", tip: "Take it easy — your body is working hard." },
  follicular: { emoji: "🌱", label: "Rising Energy", tip: "Great day for creative work and new ideas!" },
  ovulation: { emoji: "☀️", label: "Peak Energy", tip: "Best day for big tasks and meetings." },
  luteal: { emoji: "🍂", label: "Wind Down", tip: "Focus on detail work and self-care." },
};

const QUOTES = [
  { text: "You are allowed to be both a masterpiece and a work in progress.", author: "Sophia Bush" },
  { text: "She remembered who she was and the game changed.", author: "Lalah Delia" },
  { text: "You don't have to be perfect to be worthy of love and belonging.", author: "Brené Brown" },
  { text: "Your body is not a problem to be solved.", author: "Hilary McBride" },
  { text: "Rest is not idleness. It is the most productive thing you can do for yourself.", author: "FloraMind" },
  { text: "Caring for yourself is not self-indulgence. It is self-preservation.", author: "Audre Lorde" },
  { text: "You are enough, exactly as you are, right now, in this moment.", author: "FloraMind" },
  { text: "The most powerful thing you can do today is listen to your body.", author: "FloraMind" },
  { text: "Healing is not linear. Be patient with yourself.", author: "FloraMind" },
  { text: "Your cycle is not a weakness — it is a source of deep wisdom.", author: "FloraMind" },
  { text: "A woman who knows what she brings to the table is not afraid to eat alone.", author: "Unknown" },
  { text: "You owe yourself the love that you so freely give to other people.", author: "Unknown" },
  { text: "Speak your mind, even if your voice shakes.", author: "Maggie Kuhn" },
  { text: "There is no force more powerful than a woman determined to rise.", author: "W.E.B. Du Bois" },
  { text: "You are braver than you believe, stronger than you seem.", author: "A.A. Milne" },
  { text: "On particularly rough days I remind myself that my track record for getting through bad days is 100%.", author: "Unknown" },
  { text: "Be gentle with yourself. You are a child of the universe.", author: "Max Ehrmann" },
  { text: "Your feelings are valid. Your needs are valid. You are valid.", author: "FloraMind" },
  { text: "Taking care of your body is the most radical thing you can do.", author: "FloraMind" },
  { text: "Today, give yourself permission to rest without guilt.", author: "FloraMind" },
];

// Pick a different quote each day, consistently
function getDailyQuote() {
  const dayIndex = Math.floor(Date.now() / 86400000) % QUOTES.length;
  return QUOTES[dayIndex];
}

function getPhase(lastPeriodDate) {
  const today = new Date();
  const last = new Date(lastPeriodDate);
  if (isNaN(last)) return "follicular";
  const daysSince = Math.floor((today - last) / 86400000) % 28;
  if (daysSince <= 5) return "menstrual";
  if (daysSince <= 13) return "follicular";
  if (daysSince <= 16) return "ovulation";
  return "luteal";
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard({ lastPeriod, moodLog, profile, cycleLength }) {
  const [quote, setQuote] = useState(getDailyQuote());
  const [quoteIndex, setQuoteIndex] = useState(Math.floor(Date.now() / 86400000) % QUOTES.length);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long"
  });
  const phase = getPhase(lastPeriod);
  const phaseInfo = PHASE_LABELS[phase];
  const todayMood = moodLog?.history?.[0];

  const nextQuote = () => {
    const next = (quoteIndex + 1) % QUOTES.length;
    setQuoteIndex(next);
    setQuote(QUOTES[next]);
  };

  return (
    <div className="dashboard">
      <div className="welcome-card">
        <h2>{getGreeting()} {profile?.age ? "🌸" : "🌸"}</h2>
        <p className="date">{today}</p>
        <p className="phase-summary">
          {phaseInfo.emoji} You are in your <strong>{phaseInfo.label}</strong> — {phaseInfo.tip}
        </p>
      </div>

      <div className="quick-stats">
        <div className="stat-card">
          <span className="stat-num">{phaseInfo.emoji}</span>
          <span className="stat-label">Phase today</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{todayMood ? todayMood.mood : "—"}</span>
          <span className="stat-label">{todayMood ? "Last mood" : "No mood yet"}</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{moodLog?.history?.length || 0}</span>
          <span className="stat-label">Days logged</span>
        </div>
      </div>

      <div className="todays-tip">
        <h3>Today's Wellness Tip</h3>
        <p>
          {phase === "menstrual" && "Your body loses iron during your period. Eat iron-rich foods like spinach, lentils, and eggs today."}
          {phase === "follicular" && "Estrogen is rising — your memory and focus are sharper than usual. Use this energy for learning or new projects."}
          {phase === "ovulation" && "Peak confidence and communication skills. This is your best day for presentations or difficult conversations."}
          {phase === "luteal" && "Progesterone can cause fatigue and cravings. Be kind to yourself and don't skip meals."}
        </p>
      </div>

      {/* Replaced broken Quick Actions with inspirational quote card */}
      <div className="quote-card">
        <div className="quote-mark">"</div>
        <p className="quote-text">{quote.text}</p>
        <p className="quote-author">— {quote.author}</p>
        <button className="quote-next" onClick={nextQuote}>Next quote →</button>
      </div>
    </div>
  );
}
