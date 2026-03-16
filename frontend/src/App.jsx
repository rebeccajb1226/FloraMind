import { useState } from "react";
import Dashboard from "./components/Dashboard";
import VoiceDoctor from "./components/VoiceDoctor";
import MoodTracker from "./components/MoodTracker";
import Calendar from "./components/Calendar";
import Onboarding from "./components/Onboarding";
import "./App.css";

function getPhase(lastPeriodDate, cycleLength = 28) {
  if (!lastPeriodDate) return "follicular";
  const today = new Date();
  const last = new Date(lastPeriodDate);
  if (isNaN(last)) return "follicular";
  const daysSince = Math.floor((today - last) / 86400000) % cycleLength;
  if (daysSince <= 5) return "menstrual";
  if (daysSince <= 13) return "follicular";
  if (daysSince <= 16) return "ovulation";
  return "luteal";
}

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profile, setProfile] = useState(null); // null = show onboarding

  const today = new Date().toISOString().split("T")[0];
  const [lastPeriod, setLastPeriod] = useState(today);
  const [cycleLength, setCycleLength] = useState(28);
  const [moodLog, setMoodLog] = useState({
    selectedMood: null,
    selectedSymptoms: [],
    note: "",
    history: [],
  });
  const [voiceConversation, setVoiceConversation] = useState([]);

  const currentPhase = getPhase(lastPeriod, cycleLength);

  const handleOnboardingComplete = (profileData) => {
    setProfile(profileData);
    if (profileData.lastPeriod) setLastPeriod(profileData.lastPeriod);
    if (profileData.cycleLength) setCycleLength(profileData.cycleLength);
  };

  // Show onboarding if no profile yet
  if (!profile) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>🌸 FloraMind</h1>
          <p className="tagline">Your wellness, your way</p>
        </header>
        <main className="app-main">
          <Onboarding onComplete={handleOnboardingComplete} />
        </main>
      </div>
    );
  }

  const tabs = [
    { id: "dashboard", label: "Home", emoji: "🌸" },
    { id: "calendar", label: "My Week", emoji: "📅" },
    { id: "voice", label: "Talk to Aura", emoji: "🎙️" },
    { id: "mood", label: "How I Feel", emoji: "💭" },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌸 FloraMind</h1>
        <p className="tagline">Your wellness, your way</p>
      </header>

      <main className="app-main">
        {activeTab === "dashboard" && (
          <Dashboard lastPeriod={lastPeriod} moodLog={moodLog} profile={profile} cycleLength={cycleLength} />
        )}
        {activeTab === "calendar" && (
          <Calendar lastPeriod={lastPeriod} setLastPeriod={setLastPeriod} cycleLength={cycleLength} />
        )}
        {activeTab === "voice" && (
          <VoiceDoctor
            conversation={voiceConversation}
            setConversation={setVoiceConversation}
            currentPhase={currentPhase}
          />
        )}
        {activeTab === "mood" && (
          <MoodTracker moodLog={moodLog} setMoodLog={setMoodLog} />
        )}
      </main>

      <nav className="bottom-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`nav-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav-emoji">{tab.emoji}</span>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
