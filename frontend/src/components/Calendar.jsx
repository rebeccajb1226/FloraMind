import { useState, useRef } from "react";

const PHASES = {
  menstrual: { emoji: "🌙", color: "#fce4ec", label: "Rest", textColor: "#880e4f" },
  follicular: { emoji: "🌱", color: "#e8f5e9", label: "Rising", textColor: "#1b5e20" },
  ovulation: { emoji: "☀️", color: "#fff9e6", label: "Peak", textColor: "#e65100" },
  luteal: { emoji: "🍂", color: "#f3e5f5", label: "Wind Down", textColor: "#4a148c" },
};

const PHASE_TIPS = {
  menstrual: "Rest day — I've moved heavy tasks away.",
  follicular: "Rising energy — perfect for creative work.",
  ovulation: "Peak day — your best day for big tasks.",
  luteal: "Wind down — lighter load scheduled.",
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

// Generate N weeks of dates starting from Monday of current week
function getWeeks(numWeeks = 6) {
  const today = new Date();
  const day = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
  monday.setDate(monday.getDate() - 7); // start 1 week back

  return Array.from({ length: numWeeks }, (_, wi) =>
    Array.from({ length: 7 }, (_, di) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + wi * 7 + di);
      return d;
    })
  );
}

const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];
const PRIORITY_COLORS = {
  high: { bg: "#fce4ec", text: "#c2185b", border: "#c2185b" },
  medium: { bg: "#f3e5f5", text: "#7b1fa2", border: "#7b1fa2" },
  low: { bg: "#e8f5e9", text: "#2e7d32", border: "#2e7d32" },
};

export default function Calendar({ lastPeriod, setLastPeriod, cycleLength, tasks, setTasks }) {
  const todayStr = new Date().toDateString();
  const [selectedDate, setSelectedDate] = useState(new Date().toDateString());
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [newTime, setNewTime] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [activeWeekView, setActiveWeekView] = useState("month"); // "week" | "month"
  const scrollRef = useRef(null);

  const weeks = getWeeks(8); // 8 weeks = past week + 6 future weeks
  const todayPhase = getPhaseForDay(lastPeriod, new Date(), cycleLength);
  const phaseInfo = PHASES[todayPhase];

  const selectedDateObj = new Date(selectedDate);
  const selectedPhase = getPhaseForDay(lastPeriod, selectedDateObj, cycleLength);
  const selectedPhaseInfo = PHASES[selectedPhase];
  const selectedDateTasks = (tasks || [])
    .filter(t => new Date(t.date).toDateString() === selectedDate)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(prev => [...prev, { id: Date.now(), date: selectedDate, title: newTask, priority: newPriority, time: newTime }]);
    setNewTask(""); setNewTime("");
  };
  const removeTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  // Smart suggestion: warn if high-priority task is on a rest day
  const smartWarning = selectedDateTasks.some(t => t.priority === "high") && selectedPhase === "menstrual"
    ? "⚠️ High-priority tasks on a rest day — consider moving them to your peak days."
    : selectedDateTasks.some(t => t.priority === "high") && selectedPhase === "ovulation"
    ? "✅ Great! High-priority tasks on your peak energy day."
    : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", paddingBottom: "20px" }}>

      {/* Header */}
      <div style={{ background: phaseInfo.color, borderRadius: "14px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={{ fontSize: "32px" }}>{phaseInfo.emoji}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "15px", color: phaseInfo.textColor }}>Today: {phaseInfo.label}</div>
          <div style={{ fontSize: "12px", color: "#616161" }}>{PHASE_TIPS[todayPhase]}</div>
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
          <button key={v} onClick={() => setActiveWeekView(v)}
            style={{ flex: 1, padding: "7px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "13px",
              background: activeWeekView === v ? "white" : "transparent",
              color: activeWeekView === v ? "#c2185b" : "#9e9e9e" }}>
            {v === "week" ? "📅 This week" : "🗓️ 6 weeks"}
          </button>
        ))}
      </div>

      {/* Scrollable multi-week grid */}
      <div ref={scrollRef} style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", paddingBottom: "4px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: activeWeekView === "month" ? "620px" : "100%" }}>

          {/* Day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "3px" }}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => (
              <div key={d} style={{ textAlign: "center", fontSize: "10px", fontWeight: 600, color: "#9e9e9e", padding: "4px 0" }}>{d}</div>
            ))}
          </div>

          {/* Week rows */}
          {(activeWeekView === "week" ? [weeks[1]] : weeks).map((week, wi) => (
            <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "3px" }}>
              {week.map((date, di) => {
                const phase = getPhaseForDay(lastPeriod, date, cycleLength);
                const isToday = date.toDateString() === todayStr;
                const isSelected = date.toDateString() === selectedDate;
                const dayTasks = (tasks || []).filter(t => new Date(t.date).toDateString() === date.toDateString());
                const hasHighPriority = dayTasks.some(t => t.priority === "high");
                return (
                  <div key={di} onClick={() => setSelectedDate(date.toDateString())}
                    style={{
                      background: isSelected ? PHASES[phase].color : "white",
                      borderRadius: "10px", padding: "6px 3px", textAlign: "center", cursor: "pointer",
                      border: isSelected ? `2px solid ${PHASES[phase].textColor}` : isToday ? "2px solid #c2185b" : "1px solid #f0eaf0",
                      minHeight: "64px", transition: "all 0.12s",
                    }}>
                    <div style={{ fontSize: "9px", color: isToday ? "#c2185b" : "#bdbdbd" }}>{PHASES[phase].emoji}</div>
                    <div style={{ fontSize: "14px", fontWeight: isToday ? 700 : 400, color: isToday ? "#c2185b" : "#212121", lineHeight: 1.2 }}>{date.getDate()}</div>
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

      {/* Phase legend */}
      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
        {Object.entries(PHASES).map(([key, val]) => (
          <span key={key} style={{ fontSize: "10px", padding: "3px 8px", borderRadius: "20px", background: val.color, color: val.textColor, fontWeight: 500 }}>
            {val.emoji} {val.label}
          </span>
        ))}
        <span style={{ fontSize: "10px", padding: "3px 8px", borderRadius: "20px", background: "#f5f5f5", color: "#9e9e9e" }}>● high ● med ● low</span>
      </div>

      {/* Selected day panel */}
      <div style={{ background: selectedPhaseInfo.color, borderRadius: "14px", padding: "14px 16px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", color: selectedPhaseInfo.textColor, marginBottom: "2px" }}>
          {selectedDateObj.toDateString() === todayStr ? "Today" :
            selectedDateObj.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", year: "numeric" })}
        </div>
        <div style={{ fontSize: "12px", color: "#757575", marginBottom: smartWarning ? "8px" : "12px" }}>
          {selectedPhaseInfo.emoji} {selectedPhaseInfo.label}
        </div>

        {smartWarning && (
          <div style={{ fontSize: "12px", padding: "8px 10px", background: "rgba(255,255,255,0.7)", borderRadius: "8px", marginBottom: "10px", color: "#424242" }}>
            {smartWarning}
          </div>
        )}

        {selectedDateTasks.length === 0
          ? <div style={{ fontSize: "13px", color: "#9e9e9e", fontStyle: "italic", marginBottom: "12px" }}>No tasks yet. Add one below.</div>
          : <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
              {selectedDateTasks.map(t => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.75)", borderRadius: "8px", padding: "8px 10px", borderLeft: `3px solid ${PRIORITY_COLORS[t.priority || "medium"].border}` }}>
                  {t.time && <span style={{ fontSize: "12px", color: "#9e9e9e", minWidth: "38px", fontWeight: 600 }}>{t.time}</span>}
                  <span style={{ flex: 1, fontSize: "13px", color: "#212121" }}>{t.title}</span>
                  <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "10px", background: PRIORITY_COLORS[t.priority || "medium"].bg, color: PRIORITY_COLORS[t.priority || "medium"].text }}>{t.priority}</span>
                  <button onClick={() => removeTask(t.id)} style={{ background: "none", border: "none", color: "#bdbdbd", cursor: "pointer", fontSize: "16px" }}>×</button>
                </div>
              ))}
            </div>
        }

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
              style={{ border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "7px", fontSize: "13px", outline: "none", background: "rgba(255,255,255,0.8)", width: "100px" }} />
            <select value={newPriority} onChange={e => setNewPriority(e.target.value)}
              style={{ border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "7px", fontSize: "12px", background: "rgba(255,255,255,0.8)", outline: "none", flex: 1 }}>
              <option value="high">🔴 High</option>
              <option value="medium">🟣 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <input type="text" placeholder="Add a task for this day..." value={newTask}
              onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()}
              style={{ flex: 1, border: "1.5px solid rgba(255,255,255,0.8)", borderRadius: "8px", padding: "8px 12px", fontSize: "13px", outline: "none", background: "rgba(255,255,255,0.8)" }} />
            <button onClick={addTask} style={{ background: "#c2185b", color: "white", border: "none", borderRadius: "8px", padding: "8px 16px", fontWeight: 700, cursor: "pointer", fontSize: "18px" }}>+</button>
          </div>
        </div>
      </div>

    </div>
  );
}
