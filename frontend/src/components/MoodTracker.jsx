import { useState } from "react";

const MOODS = [
  { emoji: "😊", label: "Good", value: 5 },
  { emoji: "😐", label: "Okay", value: 3 },
  { emoji: "😔", label: "Low", value: 2 },
  { emoji: "😤", label: "Stressed", value: 1 },
  { emoji: "😴", label: "Tired", value: 2 },
  { emoji: "😢", label: "Sad", value: 1 },
];

const SYMPTOMS = ["Cramps", "Headache", "Bloating", "Fatigue", "Mood swings", "Back pain", "Nausea", "Anxiety"];

// FIX: moodLog and setMoodLog come from App.jsx so state survives tab switches
export default function MoodTracker({ moodLog, setMoodLog }) {
  const { selectedMood, selectedSymptoms, note, history } = moodLog;
  // FIX 2: saved is purely local UI flash — fine to keep local
  const [saved, setSaved] = useState(false);

  const setSelectedMood = (m) => setMoodLog((prev) => ({ ...prev, selectedMood: m }));
  const setNote = (v) => setMoodLog((prev) => ({ ...prev, note: v }));

  const toggleSymptom = (s) => {
    setMoodLog((prev) => ({
      ...prev,
      selectedSymptoms: prev.selectedSymptoms.includes(s)
        ? prev.selectedSymptoms.filter((x) => x !== s)
        : [...prev.selectedSymptoms, s],
    }));
  };

  const handleSave = () => {
    if (!selectedMood) return;
    const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const newEntry = {
      date: today,
      mood: selectedMood.emoji,
      symptoms: [...selectedSymptoms],
    };
    // Add to history, reset form, flash green
    setMoodLog((prev) => ({
      ...prev,
      history: [newEntry, ...prev.history.slice(0, 9)],
      selectedMood: null,
      selectedSymptoms: [],
      note: "",
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="mood-tracker">
      <h2>💭 How are you feeling today?</h2>

      <div className="mood-grid">
        {MOODS.map((m) => (
          <button
            key={m.label}
            className={`mood-btn ${selectedMood?.label === m.label ? "selected" : ""}`}
            onClick={() => setSelectedMood(m)}
          >
            <span className="mood-emoji">{m.emoji}</span>
            <span className="mood-label">{m.label}</span>
          </button>
        ))}
      </div>

      <div className="symptoms-section">
        <h3>Any symptoms today?</h3>
        <div className="symptom-chips">
          {SYMPTOMS.map((s) => (
            <button
              key={s}
              className={`symptom-chip ${selectedSymptoms.includes(s) ? "selected" : ""}`}
              onClick={() => toggleSymptom(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="note-section">
        <h3>Anything else? (optional)</h3>
        <textarea
          placeholder="Write anything you want to remember about today..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
        />
      </div>

      {/* FIX 2: saved state now properly shows green + different text + border */}
      <button
        className={`save-btn ${saved ? "save-btn-success" : ""}`}
        onClick={handleSave}
        disabled={!selectedMood || saved}
      >
        {saved ? "✅ Saved to your log!" : "Save Today's Log"}
      </button>

      <div className="history-section">
        <h3>Recent Days</h3>
        {history.length === 0 && (
          <p style={{ fontSize: "13px", color: "#9e9e9e", marginTop: "8px" }}>No entries yet. Save your first log above!</p>
        )}
        {history.map((h, i) => (
          <div key={i} className="history-row">
            <span className="history-date">{h.date}</span>
            <span className="history-mood">{h.mood}</span>
            <span className="history-symptoms">{h.symptoms.join(", ") || "No symptoms"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
