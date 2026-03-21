import { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import VoiceDoctor from "./components/VoiceDoctor";
import MoodTracker from "./components/MoodTracker";
import Calendar from "./components/Calendar";
import Onboarding from "./components/Onboarding";
import Insights from "./components/Insights";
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

// Demo data — full week, fully packed, ready for judges
function getDemoData() {
  const today = new Date();
  const d = (offset, hr) => {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    return date.toDateString();
  };
  const lastPeriod = new Date(today);
  lastPeriod.setDate(today.getDate() - 8);

  return {
    profile: { name: "Priya", age: "28", cycleLength: 28, stressors: ["Work deadlines", "Monday meetings"] },
    lastPeriod: lastPeriod.toISOString().split("T")[0],
    cycleLength: 28,
    tasks: [
      { id: 1, date: d(0), title: "Team standup", priority: "medium", time: "10:00" },
      { id: 2, date: d(0), title: "Dentist appointment", priority: "high", time: "12:00" },
      { id: 3, date: d(0), title: "Lunch with colleague", priority: "low", time: "13:30" },
      { id: 4, date: d(1), title: "Project presentation", priority: "high", time: "11:00" },
      { id: 5, date: d(1), title: "Gym session", priority: "medium", time: "18:00" },
      { id: 6, date: d(2), title: "Client call", priority: "high", time: "10:30" },
      { id: 7, date: d(2), title: "Report submission", priority: "high", time: "14:00" },
      { id: 8, date: d(3), title: "Team lunch", priority: "low", time: "13:00" },
      { id: 9, date: d(4), title: "Interview prep", priority: "high", time: "09:00" },
      { id: 10, date: d(4), title: "Walk in the park", priority: "low", time: "17:00" },
      { id: 11, date: d(5), title: "Family dinner", priority: "medium", time: "19:00" },
      { id: 12, date: d(6), title: "Self care Sunday", priority: "low", time: "10:00" },
    ],
    moodLog: {
      selectedMood: null, selectedSymptoms: [], note: "",
      history: [
        { date: new Date(today.getTime() - 86400000).toDateString(), mood: "😊", symptoms: ["Fatigue"] },
        { date: new Date(today.getTime() - 2*86400000).toDateString(), mood: "😐", symptoms: ["Headache", "Bloating"] },
        { date: new Date(today.getTime() - 3*86400000).toDateString(), mood: "😔", symptoms: ["Cramps", "Fatigue"] },
        { date: new Date(today.getTime() - 4*86400000).toDateString(), mood: "😊", symptoms: [] },
        { date: new Date(today.getTime() - 5*86400000).toDateString(), mood: "😤", symptoms: ["Mood swings", "Anxiety"] },
        { date: new Date(today.getTime() - 6*86400000).toDateString(), mood: "😴", symptoms: ["Fatigue"] },
        { date: new Date(today.getTime() - 7*86400000).toDateString(), mood: "😊", symptoms: [] },
      ],
    },
  };
}

const STORAGE_KEY = "floramind_profile_v2";
const MOOD_KEY = "floramind_mood_v2";
const TASKS_KEY = "floramind_tasks_v2";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const [lastPeriod, setLastPeriodState] = useState(today);
  const [cycleLength, setCycleLengthState] = useState(28);
  const [moodLog, setMoodLogState] = useState({ selectedMood: null, selectedSymptoms: [], note: "", history: [] });
  const [tasks, setTasksState] = useState([]);
  const [voiceConversation, setVoiceConversation] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setProfile(data.profile);
        setLastPeriodState(data.lastPeriod || today);
        setCycleLengthState(data.cycleLength || 28);
      }
      const savedMood = localStorage.getItem(MOOD_KEY);
      if (savedMood) setMoodLogState(JSON.parse(savedMood));
      const savedTasks = localStorage.getItem(TASKS_KEY);
      if (savedTasks) setTasksState(JSON.parse(savedTasks));
    } catch (e) {}
    setLoaded(true);
  }, []);

  const persist = (p, lp, cl) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile: p, lastPeriod: lp, cycleLength: cl })); } catch {}
  };

  const setLastPeriod = (v) => { setLastPeriodState(v); persist(profile, v, cycleLength); };
  const setCycleLength = (v) => { setCycleLengthState(v); persist(profile, lastPeriod, v); };
  const setMoodLog = (updater) => {
    setMoodLogState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem(MOOD_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };
  const setTasks = (updater) => {
    setTasksState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem(TASKS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const handleOnboardingComplete = (profileData) => {
    setProfile(profileData);
    if (profileData.lastPeriod) setLastPeriodState(profileData.lastPeriod);
    if (profileData.cycleLength) setCycleLengthState(Number(profileData.cycleLength));
    persist(profileData, profileData.lastPeriod || today, profileData.cycleLength || 28);
  };

  // DEMO MODE — loads full pre-populated data for judges
  const loadDemoMode = () => {
    const demo = getDemoData();
    setProfile(demo.profile);
    setLastPeriodState(demo.lastPeriod);
    setCycleLengthState(demo.cycleLength);
    setMoodLogState(demo.moodLog);
    setTasksState(demo.tasks);
    persist(demo.profile, demo.lastPeriod, demo.cycleLength);
    try {
      localStorage.setItem(MOOD_KEY, JSON.stringify(demo.moodLog));
      localStorage.setItem(TASKS_KEY, JSON.stringify(demo.tasks));
    } catch {}
  };


  const resetApp = () => {
    localStorage.clear();
    setProfile(null);
    setLastPeriodState(new Date().toISOString().split("T")[0]);
    setCycleLengthState(28);
    setMoodLogState({ selectedMood: null, selectedSymptoms: [], note: "", history: [] });
    setTasksState([]);
    setVoiceConversation([]);
    setActiveTab("dashboard");
  };

  const currentPhase = getPhase(lastPeriod, cycleLength);

  if (!loaded) return null;

  if (!profile) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>🌸 FloraMind</h1>
          <p className="tagline">Your wellness, your way</p>
        </header>
        <main className="app-main">
          <Onboarding onComplete={handleOnboardingComplete} onDemo={loadDemoMode} />
        </main>
      </div>
    );
  }

  const tabs = [
    { id: "dashboard", label: "Home", emoji: "🌸" },
    { id: "calendar", label: "My Week", emoji: "📅" },
    { id: "voice", label: "Aura", emoji: "🎙️" },
    { id: "mood", label: "Mood", emoji: "💭" },
    { id: "insights", label: "Insights", emoji: "✨" },
  ];

  return (
    <div className="app">
      <header className="app-header" style={{position:"relative"}}>
        <h1>🌸 FloraMind</h1>
        <p className="tagline">Your wellness, your way</p>
        <button onClick={resetApp} style={{position:"absolute",top:"8px",right:"10px",background:"transparent",border:"none",color:"rgba(255,255,255,0.15)",fontSize:"10px",cursor:"pointer",padding:"4px 6px",borderRadius:"4px"}} title="Reset app">↺</button>
      </header>
      <main className="app-main">
        {activeTab === "dashboard" && <Dashboard lastPeriod={lastPeriod} moodLog={moodLog} profile={profile} cycleLength={cycleLength} currentPhase={currentPhase} tasks={tasks} setActiveTab={setActiveTab} />}
        {activeTab === "calendar" && <Calendar lastPeriod={lastPeriod} setLastPeriod={setLastPeriod} cycleLength={cycleLength} currentPhase={currentPhase} tasks={tasks} setTasks={setTasks} />}
        {activeTab === "voice" && <VoiceDoctor conversation={voiceConversation} setConversation={setVoiceConversation} currentPhase={currentPhase} />}
        {activeTab === "mood" && <MoodTracker moodLog={moodLog} setMoodLog={setMoodLog} />}
        {activeTab === "insights" && <Insights moodLog={moodLog} lastPeriod={lastPeriod} cycleLength={cycleLength} currentPhase={currentPhase} />}
      </main>
      <nav className="bottom-nav">
        {tabs.map((tab) => (
          <button key={tab.id} className={`nav-btn ${activeTab === tab.id ? "active" : ""}`} onClick={() => setActiveTab(tab.id)}>
            <span className="nav-emoji">{tab.emoji}</span>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
