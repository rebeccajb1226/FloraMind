import { useState } from "react";

const MOODS = [
  { emoji: "😊", label: "Good", value: 5 },
  { emoji: "😐", label: "Okay", value: 3 },
  { emoji: "😔", label: "Low", value: 2 },
  { emoji: "😤", label: "Stressed", value: 1 },
  { emoji: "😴", label: "Tired", value: 2 },
  { emoji: "😢", label: "Sad", value: 1 },
];

const PHYSICAL_SYMPTOMS = ["Cramps", "Headache", "Bloating", "Fatigue", "Back pain", "Nausea", "Breast tenderness", "Dizziness"];
const MENTAL_SYMPTOMS = ["Anxiety", "Brain fog", "Mood swings", "Irritability", "Low motivation", "Overwhelmed", "Loneliness", "Intrusive thoughts"];

function getDaysLogged(history) {
  return (history || []).length;
}

function getFoundationProgress(history) {
  const days = getDaysLogged(history);
  const target = 60;
  return Math.min(Math.round((days / target) * 100), 100);
}

export default function MoodTracker({ moodLog, setMoodLog }) {
  const { selectedMood, selectedSymptoms = [], note, history = [] } = moodLog;
  const [saved, setSaved] = useState(false);
  const [activeSymptomTab, setActiveSymptomTab] = useState("physical");

  const daysLogged = getDaysLogged(history);
  const foundationDone = daysLogged >= 60;
  const progress = getFoundationProgress(history);
  const daysLeft = Math.max(60 - daysLogged, 0);

  const setSelectedMood = (m) => setMoodLog(prev => ({ ...prev, selectedMood: m }));
  const setNote = (v) => setMoodLog(prev => ({ ...prev, note: v }));

  const toggleSymptom = (s) => {
    setMoodLog(prev => ({
      ...prev,
      selectedSymptoms: (prev.selectedSymptoms || []).includes(s)
        ? (prev.selectedSymptoms || []).filter(x => x !== s)
        : [...(prev.selectedSymptoms || []), s],
    }));
  };

  const handleSave = () => {
    if (!selectedMood) return;
    const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const newEntry = { date: today, fullDate: new Date().toDateString(), mood: selectedMood.emoji, symptoms: [...(selectedSymptoms || [])], note };
    setMoodLog(prev => ({
      ...prev,
      history: [newEntry, ...(prev.history || []).slice(0, 89)], // keep 90 days
      selectedMood: null,
      selectedSymptoms: [],
      note: "",
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="mood-tracker">

      {/* 60-day foundation progress */}
      <div style={{ background: foundationDone ? "#e8f5e9" : "#fce4ec", borderRadius: "14px", padding: "14px 16px", marginBottom: "4px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: foundationDone ? "#2e7d32" : "#c2185b" }}>
            {foundationDone ? "✅ Aura Foundation complete!" : "🌱 Building your Aura Foundation"}
          </div>
          <div style={{ fontSize: "12px", color: "#9e9e9e" }}>{daysLogged}/60 days</div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.5)", borderRadius: "20px", height: "8px", overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "8px", background: foundationDone ? "#2e7d32" : "#c2185b", borderRadius: "20px", transition: "width 0.3s" }} />
        </div>
        <div style={{ fontSize: "11px", color: "#757575", marginTop: "6px" }}>
          {foundationDone
            ? "Aura now has a solid personalised health baseline built from your data."
            : `${daysLeft} more days until Aura fully understands your personal patterns. Log daily for best results.`}
        </div>
        {!foundationDone && daysLogged === 0 && (
          <div style={{ fontSize: "11px", color: "#c2185b", marginTop: "4px", fontWeight: 500 }}>
            ⚠️ Daily logging is required for the first 60 days to build your foundation.
          </div>
        )}
      </div>

      <h2>💭 How are you feeling today?</h2>

      {/* Mood grid */}
      <div className="mood-grid">
        {MOODS.map((m) => (
          <button key={m.label}
            className={`mood-btn ${selectedMood?.label === m.label ? "selected" : ""}`}
            onClick={() => setSelectedMood(m)}>
            <span className="mood-emoji">{m.emoji}</span>
            <span className="mood-label">{m.label}</span>
          </button>
        ))}
      </div>

      {/* Symptoms — physical and mental tabs */}
      <div className="symptoms-section">
        <div style={{ display: "flex", gap: "6px", marginBottom: "10px", background: "#f5f0f5", borderRadius: "10px", padding: "3px" }}>
          {["physical", "mental"].map(tab => (
            <button key={tab} onClick={() => setActiveSymptomTab(tab)}
              style={{ flex: 1, padding: "7px", borderRadius: "8px", border: "none", cursor: "pointer",
                fontWeight: 600, fontSize: "12px",
                background: activeSymptomTab === tab ? "white" : "transparent",
                color: activeSymptomTab === tab ? "#c2185b" : "#9e9e9e" }}>
              {tab === "physical" ? "🩺 Physical symptoms" : "🧠 Mental symptoms"}
            </button>
          ))}
        </div>
        <div className="symptom-chips">
          {(activeSymptomTab === "physical" ? PHYSICAL_SYMPTOMS : MENTAL_SYMPTOMS).map(s => (
            <button key={s}
              className={`symptom-chip ${(selectedSymptoms || []).includes(s) ? "selected" : ""}`}
              onClick={() => toggleSymptom(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Note */}
      <div className="note-section">
        <h3>Anything else? (optional)</h3>
        <textarea placeholder="Write anything you want to remember about today..."
          value={note} onChange={e => setNote(e.target.value)} rows={3} />
      </div>

      <button className={`save-btn ${saved ? "save-btn-success" : ""}`}
        onClick={handleSave} disabled={!selectedMood || saved}>
        {saved ? "✅ Saved to your log!" : "Save Today's Log"}
      </button>

      {/* History */}
      <div className="history-section">
        <h3>Recent Days</h3>
        {history.length === 0
          ? <p style={{ fontSize: "13px", color: "#9e9e9e", marginTop: "8px" }}>No entries yet. Save your first log above!</p>
          : history.slice(0, 10).map((h, i) => (
            <div key={i} className="history-row">
              <span className="history-date">{h.date}</span>
              <span className="history-mood">{h.mood}</span>
              <span className="history-symptoms">{(h.symptoms || []).join(", ") || "No symptoms"}</span>
            </div>
          ))
        }
      </div>
    </div>
  );
}
