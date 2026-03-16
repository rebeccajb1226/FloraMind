import { useState } from "react";

const PHASES = {
  menstrual: { emoji: "🌙", color: "#fce4ec", label: "Rest Phase", tip: "Be gentle with yourself today." },
  follicular: { emoji: "🌱", color: "#e8f5e9", label: "Rising Energy", tip: "Great day for new ideas!" },
  ovulation: { emoji: "☀️", color: "#fff9e6", label: "Peak Energy", tip: "Best day for big tasks & meetings." },
  luteal: { emoji: "🍂", color: "#f3e5f5", label: "Wind Down", tip: "Focus on detail work and self-care." },
};

function getPhase(lastPeriodDate, cycleLength = 28) {
  const today = new Date();
  const last = new Date(lastPeriodDate);
  if (isNaN(last)) return "follicular";
  const daysSince = Math.floor((today - last) / 86400000) % cycleLength;
  if (daysSince <= 5) return "menstrual";
  if (daysSince <= 13) return "follicular";
  if (daysSince <= 16) return "ovulation";
  return "luteal";
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Calendar({ lastPeriod, setLastPeriod }) {
  const phase = getPhase(lastPeriod);
  const phaseInfo = PHASES[phase];

  const [tasks, setTasks] = useState([
    { id: 1, day: 1, title: "Team meeting", priority: "high" },
    { id: 2, day: 3, title: "Doctor appointment", priority: "high" },
    { id: 3, day: 4, title: "Grocery shopping", priority: "low" },
    { id: 4, day: 6, title: "Call mom", priority: "low" },
  ]);
  const [newTask, setNewTask] = useState("");
  const [selectedDay, setSelectedDay] = useState(null);

  const addTask = () => {
    if (!newTask.trim() || selectedDay === null) return;
    setTasks((prev) => [...prev, {
      id: Date.now(), day: selectedDay, title: newTask, priority: "medium"
    }]);
    setNewTask("");
  };

  return (
    <div className="calendar-view">
      <div className="phase-banner" style={{ background: phaseInfo.color }}>
        <span className="phase-emoji">{phaseInfo.emoji}</span>
        <div>
          <strong>{phaseInfo.label}</strong>
          <p>{phaseInfo.tip}</p>
        </div>
      </div>

      <div className="cycle-input">
        <label>Last period start date:</label>
        <input
          type="date"
          value={lastPeriod}
          onChange={(e) => setLastPeriod(e.target.value)}
        />
      </div>

      <div className="week-grid">
        {DAYS.map((day, i) => (
          <div
            key={day}
            className={`day-col ${selectedDay === i ? "selected" : ""}`}
            onClick={() => setSelectedDay(i)}
          >
            <div className="day-label">{day}</div>
            <div className="day-tasks">
              {tasks.filter((t) => t.day === i).map((t) => (
                <div key={t.id} className={`task-chip priority-${t.priority}`}>
                  {t.title}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selectedDay !== null && (
        <div className="add-task-row">
          <input
            type="text"
            placeholder={`Add task for ${DAYS[selectedDay]}...`}
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
          />
          <button onClick={addTask}>Add</button>
        </div>
      )}

      <div className="phase-legend">
        {Object.entries(PHASES).map(([key, val]) => (
          <span key={key} className="legend-item" style={{ background: val.color }}>
            {val.emoji} {val.label}
          </span>
        ))}
      </div>
    </div>
  );
}
