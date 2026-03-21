import { useState } from "react";

const PHASES = {
  menstrual: { emoji: "🌙", color: "#fce4ec", label: "Rest", textColor: "#880e4f",
    allowPhysical: ["low"], allowMental: ["low"],
    tip: "Rest day — light tasks only. Both physical and mental energy are low." },
  follicular: { emoji: "🌱", color: "#e8f5e9", label: "Rising", textColor: "#1b5e20",
    allowPhysical: ["low","medium"], allowMental: ["low","medium","high"],
    tip: "Rising energy — great for creative and mentally demanding work." },
  ovulation: { emoji: "☀️", color: "#fff9e6", label: "Peak", textColor: "#e65100",
    allowPhysical: ["low","medium","high"], allowMental: ["low","medium","high"],
    tip: "Peak day — best for everything. Schedule your hardest tasks here." },
  luteal: { emoji: "🍂", color: "#f3e5f5", label: "Wind Down", textColor: "#4a148c",
    allowPhysical: ["low","medium"], allowMental: ["low","medium"],
    tip: "Wind down — detail work is fine. Avoid high-pressure decisions." },
};

function getPhaseForDay(lastPeriodDate, targetDate, cycleLength = 28) {
  const last = new Date(lastPeriodDate);
  if (isNaN(last)) return "follicular";
  const daysSince = Math.floor((targetDate - last) / 86400000) % cycleLength;
  if (daysSince < 0) return "follicular";
  if (daysSince <= 5) return "menstrual";
  if (daysSince <= 13) return "follicular";
  if (daysSince <= 16) return "ovulation";
  return "luteal";
}

function getWeeks(numWeeks = 8) {
  const today = new Date();
  const day = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1) - 7);
  return Array.from({ length: numWeeks }, (_, wi) =>
    Array.from({ length: 7 }, (_, di) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + wi * 7 + di);
      return d;
    })
  );
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PRIORITY_COLORS = {
  high: { bg: "#fce4ec", text: "#c2185b", border: "#c2185b" },
  medium: { bg: "#f3e5f5", text: "#7b1fa2", border: "#7b1fa2" },
  low: { bg: "#e8f5e9", text: "#2e7d32", border: "#2e7d32" },
};

function getSmartWarning(task, phase) {
  const phaseInfo = PHASES[phase];
  const physicalOk = phaseInfo.allowPhysical.includes(task.physicalStrain || "medium");
  const mentalOk = phaseInfo.allowMental.includes(task.mentalStrain || "medium");
  if (!physicalOk && !mentalOk) return { type: "danger", msg: `⚠️ High physical AND mental strain on a ${phaseInfo.label} day — consider moving this task.` };
  if (!physicalOk) return { type: "warn", msg: `⚠️ High physical strain on a ${phaseInfo.label} day — your body may struggle.` };
  if (!mentalOk) return { type: "warn", msg: `🧠 High mental strain on a ${phaseInfo.label} day — consider rescheduling to your follicular or ovulation phase.` };
  if (phase === "ovulation") return { type: "good", msg: `✅ Peak day — perfect for this task!` };
  return null;
}

export default function Calendar({ lastPeriod, setLastPeriod, cycleLength, tasks, setTasks }) {
  const todayStr = new Date().toDateString();
  const [selectedDate, setSelectedDate] = useState(new Date().toDateString());
  const [newTask, setNewTask] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newPhysical, setNewPhysical] = useState("medium");
  const [newMental, setNewMental] = useState("medium");
  const [showSettings, setShowSettings] = useState(false);
  const [weekView, setWeekView] = useState("month");

  const weeks = getWeeks(8);
  const todayPhase = getPhaseForDay(lastPeriod, new Date(), cycleLength);
  const phaseInfo = PHASES[todayPhase];

  const selectedDateObj = new Date(selectedDate);
  const selectedPhase = getPhaseForDay(lastPeriod, selectedDateObj, cycleLength);
  const selectedPhaseInfo = PHASES[selectedPhase];
  const selectedDateTasks = (tasks || [])
    .filter(t => new Date(t.date).toDateString() === selectedDate)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  // Overall priority = worst of physical + mental
  const getPriority = (physical, mental) => {
    const rank = { low: 1, medium: 2, high: 3 };
    return rank[physical] >= rank[mental] ? physical : mental;
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const priority = getPriority(newPhysical, newMental);
    setTasks(prev => [...prev, {
      id: Date.now(), date: selectedDate, title: newTask,
      priority, physicalStrain: newPhysical, mentalStrain: newMental, time: newTime
    }]);
    setNewTask(""); setNewTime("");
  };

  const removeTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", paddingBottom: "20px" }}>

      {/* Phase banner */}
      <div style={{ background: phaseInfo.color, borderRadius: "14px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={{ fontSize: "32px" }}>{phaseInfo.emoji}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "15px", color: phaseInfo.textColor }}>Today: {phaseInfo.label}</div>
          <div style={{ fontSize: "12px", color: "#616161" }}>{phaseInfo.tip}</div>
        </div>
        <button onClick={() => setShowSettings(!showSettings)}
          style={{ background: "rgba(255,255,255,0.7)", border: "none", borderRadius: "8px", padding: "6px 10px", fontSize: "16px", cursor: "pointer" }}>⚙️</button>
      </div>

      {showSettings && (
        <div style={{ background: "white", borderRadius: "12px", padding: "14px", border: "1px solid #f0e4f0" }}>
          <div style={{ fontSize: "13px", color: "#757575", marginBottom: "6px" }}>Last period start date</div>
          <input type="date" value={lastPeriod} onChange={e => setLastPeriod(e.target.value)}
            style={{ width: "100%", border: "1.5px solid #f0e4f0", borderRadius: "8px", padding: "8px 12px", fontSize: "14px", outline: "none" }} />
        </div>
      )}

      {/* View toggle */}
      <div style={{ display: "flex", gap: "6px", background: "#f5f0f5", borderRadius: "10px", padding: "3px" }}>
        {["week", "month"].map(v => (
          <button key={v} onClick={() => setWeekView(v)}
            style={{ flex: 1, padding: "7px", borderRadius: "8px", border: "none", cursor: "pointer",
              fontWeight: 600, fontSize: "13px",
              background: weekView === v ? "white" : "transparent",
              color: weekView === v ? "#c2185b" : "#9e9e9e" }}>
            {v === "week" ? "📅 This week" : "🗓️ 6 weeks"}
          </button>
        ))}
      </div>

      {/* Scrollable calendar */}
      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <div style={{ minWidth: weekView === "month" ? "620px" : "100%", display: "flex", flexDirection: "column", gap: "3px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "3px" }}>
            {DAY_NAMES.map(d => (
              <div key={d} style={{ textAlign: "center", fontSize: "10px", fontWeight: 600, color: "#9e9e9e", padding: "4px 0" }}>{d}</div>
            ))}
          </div>
          {(weekView === "week" ? [weeks[1]] : weeks).map((week, wi) => (
            <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "3px" }}>
              {week.map((date, di) => {
                const phase = getPhaseForDay(lastPeriod, date, cycleLength);
                const isToday = date.toDateString() === todayStr;
                const isSelected = date.toDateString() === selectedDate;
                const dayTasks = (tasks || []).filter(t => new Date(t.date).toDateString() === date.toDateString());
                return (
                  <div key={di} onClick={() => setSelectedDate(date.toDateString())}
                    style={{ background: isSelected ? PHASES[phase].color : "white", borderRadius: "10px",
                      padding: "6px 3px", textAlign: "center", cursor: "pointer", minHeight: "64px",
                      border: isSelected ? `2px solid ${PHASES[phase].textColor}` : isToday ? "2px solid #c2185b" : "1px solid #f0eaf0" }}>
                    <div style={{ fontSize: "9px", color: isToday ? "#c2185b" : "#bdbdbd" }}>{PHASES[phase].emoji}</div>
                    <div style={{ fontSize: "14px", fontWeight: isToday ? 700 : 400, color: isToday ? "#c2185b" : "#212121" }}>{date.getDate()}</div>
                    {dayTasks.length > 0 && (
                      <div style={{ display: "flex", justifyContent: "center", gap: "2px", marginTop: "3px", flexWrap: "wrap" }}>
                        {dayTasks.slice(0, 3).map((t, i) => (
                          <div key={i} style={{ width: "5px", height: "5px", borderRadius: "50%",
                            background: t.priority === "high" ? "#c2185b" : t.priority === "medium" ? "#7b1fa2" : "#2e7d32" }} />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
        {Object.entries(PHASES).map(([key, val]) => (
          <span key={key} style={{ fontSize: "10px", padding: "3px 8px", borderRadius: "20px", background: val.color, color: val.textColor, fontWeight: 500 }}>
            {val.emoji} {val.label}
          </span>
        ))}
      </div>

      {/* Selected day */}
      <div style={{ background: selectedPhaseInfo.color, borderRadius: "14px", padding: "14px 16px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", color: selectedPhaseInfo.textColor, marginBottom: "2px" }}>
          {selectedDateObj.toDateString() === todayStr ? "Today" :
            selectedDateObj.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", year: "numeric" })}
        </div>
        <div style={{ fontSize: "12px", color: "#757575", marginBottom: "10px" }}>{selectedPhaseInfo.emoji} {selectedPhaseInfo.label} — {selectedPhaseInfo.tip}</div>

        {selectedDateTasks.length === 0
          ? <div style={{ fontSize: "13px", color: "#9e9e9e", fontStyle: "italic", marginBottom: "12px" }}>No tasks yet.</div>
          : <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
              {selectedDateTasks.map(t => {
                const warning = getSmartWarning(t, selectedPhase);
                return (
                  <div key={t.id}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.75)", borderRadius: "8px", padding: "8px 10px", borderLeft: `3px solid ${PRIORITY_COLORS[t.priority || "medium"].border}` }}>
                      {t.time && <span style={{ fontSize: "12px", color: "#9e9e9e", minWidth: "38px", fontWeight: 600 }}>{t.time}</span>}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "13px", color: "#212121" }}>{t.title}</div>
                        <div style={{ fontSize: "10px", color: "#9e9e9e", marginTop: "2px" }}>
                          💪 {t.physicalStrain || "medium"} physical · 🧠 {t.mentalStrain || "medium"} mental
                        </div>
                      </div>
                      <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "10px", background: PRIORITY_COLORS[t.priority || "medium"].bg, color: PRIORITY_COLORS[t.priority || "medium"].text }}>{t.priority}</span>
                      <button onClick={() => removeTask(t.id)} style={{ background: "none", border: "none", color: "#bdbdbd", cursor: "pointer", fontSize: "16px" }}>×</button>
                    </div>
                    {warning && (
                      <div style={{ fontSize: "11px", padding: "5px 10px", marginTop: "3px", borderRadius: "6px",
                        background: warning.type === "good" ? "#e8f5e9" : "#fff3e0",
                        color: warning.type === "good" ? "#2e7d32" : "#e65100" }}>
                        {warning.msg}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
        }

        {/* Add task */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
              style={{ border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "7px", fontSize: "13px", outline: "none", background: "rgba(255,255,255,0.8)", width: "90px" }} />
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
              <select value={newPhysical} onChange={e => setNewPhysical(e.target.value)}
                style={{ border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "6px 8px", fontSize: "12px", background: "rgba(255,255,255,0.8)", outline: "none" }}>
                <option value="low">💪 Low physical strain</option>
                <option value="medium">💪 Medium physical strain</option>
                <option value="high">💪 High physical strain</option>
              </select>
              <select value={newMental} onChange={e => setNewMental(e.target.value)}
                style={{ border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "6px 8px", fontSize: "12px", background: "rgba(255,255,255,0.8)", outline: "none" }}>
                <option value="low">🧠 Low mental strain</option>
                <option value="medium">🧠 Medium mental strain</option>
                <option value="high">🧠 High mental strain</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <input type="text" placeholder="Add a task..." value={newTask}
              onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()}
              style={{ flex: 1, border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", outline: "none", background: "rgba(255,255,255,0.8)" }} />
            <button onClick={addTask} style={{ background: "#c2185b", color: "white", border: "none", borderRadius: "8px", padding: "8px 16px", fontWeight: 700, cursor: "pointer", fontSize: "18px" }}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
