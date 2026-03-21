import { useState } from "react";

const STEPS = [
  { id: "welcome", title: "Welcome to FloraMind 🌸", subtitle: "Your cycle-aware wellness companion. Let's set up your Aura Profile in 2 minutes.", type: "info" },
  { id: "age", title: "How old are you?", subtitle: "This helps personalise your health insights.", type: "number", placeholder: "e.g. 28", field: "age" },
  { id: "cycleLength", title: "How long is your usual cycle?", subtitle: "Count from day 1 of one period to day 1 of the next.", type: "options", field: "cycleLength",
    options: ["21 days", "24 days", "28 days", "30 days", "32 days", "Not sure (use 28)"] },
  { id: "lastPeriod", title: "When did your last period start?", subtitle: "This lets us predict your phases accurately.", type: "date", field: "lastPeriod" },
  { id: "stressors", title: "What are your top stressors?", subtitle: "Pick all that apply — Aura will plan around these.", type: "multiselect", field: "stressors",
    options: ["Monday meetings", "Work deadlines", "Family responsibilities", "Sleep problems", "Financial stress", "Health anxiety", "Relationship stress", "Loneliness"] },
  { id: "done", title: "Your Aura Profile is ready! ✨", subtitle: "FloraMind will now adapt your calendar and health support every single day.", type: "done" },
];

export default function Onboarding({ onComplete, onDemo }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ age: "", cycleLength: "28", lastPeriod: "", stressors: [] });
  const [secretTaps, setSecretTaps] = useState(0);

  const current = STEPS[step];
  const update = (field, value) => setProfile(p => ({ ...p, [field]: value }));
  const toggleOption = (field, opt) => {
    setProfile(p => {
      const arr = p[field] || [];
      return { ...p, [field]: arr.includes(opt) ? arr.filter(x => x !== opt) : [...arr, opt] };
    });
  };
  const canNext = () => {
    if (current.type === "info" || current.type === "done" || current.type === "multiselect") return true;
    const val = profile[current.field];
    return val && String(val).trim() !== "";
  };
  const next = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else onComplete({ ...profile, cycleLength: parseInt(profile.cycleLength) || 28 });
  };

  // Secret tap counter on the flower emoji — 3 taps = demo mode
  const handleSecretTap = () => {
    const newCount = secretTaps + 1;
    setSecretTaps(newCount);
    if (newCount >= 3) onDemo();
  };

  return (
    <div className="onboarding">
      <div className="onboard-progress">
        {STEPS.map((_, i) => (
          <div key={i} className={`onboard-dot ${i <= step ? "active" : ""}`} />
        ))}
      </div>

      <div className="onboard-card">
        {/* Secret trigger — tap the 🌸 in title 3 times */}
        <h2 onClick={handleSecretTap} style={{ cursor: "default" }}>{current.title}</h2>
        <p className="onboard-sub">{current.subtitle}</p>

        {current.type === "number" && (
          <input type="number" className="onboard-input" placeholder={current.placeholder}
            value={profile[current.field]} onChange={e => update(current.field, e.target.value)} min="13" max="80" />
        )}
        {current.type === "date" && (
          <input type="date" className="onboard-input" value={profile[current.field]}
            onChange={e => update(current.field, e.target.value)} max={new Date().toISOString().split("T")[0]} />
        )}
        {current.type === "options" && (
          <div className="onboard-options">
            {current.options.map(opt => {
              const val = parseInt(opt) || 28;
              const selected = String(profile[current.field]) === String(val);
              return (
                <button key={opt} className={`onboard-option ${selected ? "selected" : ""}`}
                  onClick={() => update(current.field, String(val))}>{opt}</button>
              );
            })}
          </div>
        )}
        {current.type === "multiselect" && (
          <div className="onboard-options">
            {current.options.map(opt => (
              <button key={opt} className={`onboard-option ${(profile[current.field] || []).includes(opt) ? "selected" : ""}`}
                onClick={() => toggleOption(current.field, opt)}>{opt}</button>
            ))}
          </div>
        )}
        {current.type === "done" && (
          <div className="onboard-done-summary">
            <div className="onboard-summary-row"><span>Age</span><strong>{profile.age}</strong></div>
            <div className="onboard-summary-row"><span>Cycle length</span><strong>{profile.cycleLength} days</strong></div>
            <div className="onboard-summary-row"><span>Last period</span><strong>{profile.lastPeriod || "Not set"}</strong></div>
            <div className="onboard-summary-row"><span>Stressors</span><strong>{profile.stressors.join(", ") || "None"}</strong></div>
          </div>
        )}

        {/* Secret hint — tiny barely visible text */}
        {secretTaps === 1 && <p style={{ fontSize: "10px", color: "#e8d5e8", marginTop: "8px" }}>·</p>}
        {secretTaps === 2 && <p style={{ fontSize: "10px", color: "#e8d5e8", marginTop: "8px" }}>··</p>}
      </div>

      <button className="onboard-next-btn" onClick={next} disabled={!canNext()}>
        {step === STEPS.length - 1 ? "Start using FloraMind 🌸" : "Next →"}
      </button>

      {step > 0 && step < STEPS.length - 1 && (
        <>
          <button className="onboard-back" onClick={() => setStep(s => s - 1)}>← Back</button>
        </>
      )}
    </div>
  );
}
