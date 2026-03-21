import { useState, useEffect, useRef } from "react";

const PHASE_INFO = {
  menstrual: { emoji: "🌙", label: "Rest Phase", color: "#fce4ec", textColor: "#880e4f" },
  follicular: { emoji: "🌱", label: "Rising Energy", color: "#e8f5e9", textColor: "#1b5e20" },
  ovulation: { emoji: "☀️", label: "Peak Energy", color: "#fff9e6", textColor: "#e65100" },
  luteal: { emoji: "🍂", label: "Wind Down", color: "#f3e5f5", textColor: "#4a148c" },
};

const MOOD_SCORES = { "😊": 5, "😐": 3, "😔": 2, "😤": 1, "😴": 2, "😢": 1 };

function getPhaseForDay(lastPeriodDate, targetDate, cycleLength) {
  const last = new Date(lastPeriodDate);
  if (isNaN(last)) return "follicular";
  const daysSince = Math.floor((targetDate - last) / 86400000) % cycleLength;
  if (daysSince <= 5) return "menstrual";
  if (daysSince <= 13) return "follicular";
  if (daysSince <= 16) return "ovulation";
  return "luteal";
}

export default function Insights({ moodLog, lastPeriod, cycleLength, currentPhase }) {
  const canvasRef = useRef(null);
  const moodCanvasRef = useRef(null);
  const [reminders, setReminders] = useState([]);
  const [loadingReminders, setLoadingReminders] = useState(false);
  const phaseInfo = PHASE_INFO[currentPhase];

  // Build 7-day energy data
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 3 + i);
    const phase = getPhaseForDay(lastPeriod, d, cycleLength);
    const energyMap = { menstrual: 2, follicular: 6, ovulation: 9, luteal: 5 };
    const history = moodLog.history || [];
    const entry = history.find(h => {
      try { return new Date(h.date).toDateString() === d.toDateString(); } catch { return false; }
    });
    const moodScore = entry ? (MOOD_SCORES[entry.mood] || 3) : null;
    return { day: d.toLocaleDateString("en-IN", { weekday: "short" }), energy: energyMap[phase], mood: moodScore, phase, isToday: i === 3 };
  });

  // Draw energy curve
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const pad = { l: 30, r: 20, t: 20, b: 30 };
    const graphW = W - pad.l - pad.r;
    const graphH = H - pad.t - pad.b;
    const stepX = graphW / (weekData.length - 1);

    // Grid lines
    ctx.strokeStyle = "#f5f5f5";
    ctx.lineWidth = 1;
    [2, 4, 6, 8].forEach(v => {
      const y = pad.t + graphH - (v / 10) * graphH;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
    });

    // Energy line
    ctx.beginPath();
    ctx.strokeStyle = "#c2185b";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    weekData.forEach((d, i) => {
      const x = pad.l + i * stepX;
      const y = pad.t + graphH - (d.energy / 10) * graphH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Fill under line
    ctx.beginPath();
    weekData.forEach((d, i) => {
      const x = pad.l + i * stepX;
      const y = pad.t + graphH - (d.energy / 10) * graphH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(pad.l + (weekData.length - 1) * stepX, pad.t + graphH);
    ctx.lineTo(pad.l, pad.t + graphH);
    ctx.closePath();
    ctx.fillStyle = "rgba(194,24,91,0.08)";
    ctx.fill();

    // Dots + today highlight
    weekData.forEach((d, i) => {
      const x = pad.l + i * stepX;
      const y = pad.t + graphH - (d.energy / 10) * graphH;
      ctx.beginPath();
      ctx.arc(x, y, d.isToday ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = d.isToday ? "#c2185b" : "white";
      ctx.strokeStyle = "#c2185b";
      ctx.lineWidth = 2;
      ctx.fill(); ctx.stroke();
    });

    // Day labels
    ctx.fillStyle = "#9e9e9e";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";
    weekData.forEach((d, i) => {
      ctx.fillStyle = d.isToday ? "#c2185b" : "#9e9e9e";
      ctx.font = d.isToday ? "bold 10px Arial" : "10px Arial";
      ctx.fillText(d.day, pad.l + i * stepX, H - 8);
    });
  }, [weekData]);

  // Draw mood bars
  useEffect(() => {
    const canvas = moodCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const pad = { l: 30, r: 20, t: 10, b: 30 };
    const graphW = W - pad.l - pad.r;
    const graphH = H - pad.t - pad.b;
    const barW = (graphW / weekData.length) * 0.6;
    const gap = graphW / weekData.length;

    weekData.forEach((d, i) => {
      const x = pad.l + i * gap + gap * 0.2;
      const score = d.mood || 0;
      const barH = (score / 5) * graphH;
      const y = pad.t + graphH - barH;
      ctx.fillStyle = d.mood ? (score >= 4 ? "#a5d6a7" : score >= 3 ? "#ffe082" : "#ef9a9a") : "#f5f5f5";
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH || 4, 4);
      ctx.fill();
      ctx.fillStyle = d.isToday ? "#c2185b" : "#9e9e9e";
      ctx.font = d.isToday ? "bold 10px Arial" : "10px Arial";
      ctx.textAlign = "center";
      ctx.fillText(d.day, x + barW / 2, H - 8);
    });
  }, [weekData]);

  // Generate AI reminders
  const generateReminders = async () => {
    setLoadingReminders(true);
    try {
      const res = await fetch("http://localhost:8001/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: "You are FloraMind's wellness scheduler. Generate exactly 4 short, warm daily reminders for a woman based on her cycle phase. Each reminder should be 1 sentence, practical, and caring. Return ONLY a JSON array of 4 strings. No other text.",
          messages: [{ role: "user", content: `Current phase: ${currentPhase}. Generate 4 personalised reminders for today.` }],
          max_tokens: 300,
        }),
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "[]";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setReminders(Array.isArray(parsed) ? parsed : []);
    } catch {
      setReminders([
        `${phaseInfo.emoji} Your energy is ${currentPhase === "menstrual" ? "low" : currentPhase === "ovulation" ? "at peak" : "rising"} today — plan accordingly.`,
        "💧 Drink a full glass of water before your next task.",
        "🚶 A 10-minute walk will boost your focus this afternoon.",
        "🌙 Wind down 30 minutes before bed — no screens.",
      ]);
    }
    setLoadingReminders(false);
  };

  useEffect(() => { generateReminders(); }, [currentPhase]);

  // Next period prediction
  const nextPeriod = new Date(lastPeriod);
  nextPeriod.setDate(nextPeriod.getDate() + cycleLength);
  const daysUntil = Math.ceil((nextPeriod - new Date()) / 86400000);

  const protectedDays = weekData.filter(d => d.phase === "menstrual" || d.phase === "luteal").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", paddingBottom: "20px" }}>

      {/* Header stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
        {[
          { num: phaseInfo.emoji, label: "Today's phase" },
          { num: daysUntil > 0 ? `${daysUntil}d` : "Now", label: "Next period" },
          { num: `${protectedDays}`, label: "Rest days this week" },
        ].map((s, i) => (
          <div key={i} style={{ background: "white", borderRadius: "12px", padding: "12px 8px", textAlign: "center", border: "1px solid #f5f0f5" }}>
            <div style={{ fontSize: i === 0 ? "22px" : "20px", fontWeight: 700, color: "#c2185b" }}>{s.num}</div>
            <div style={{ fontSize: "10px", color: "#9e9e9e", marginTop: "2px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Energy curve */}
      <div style={{ background: "white", borderRadius: "14px", padding: "14px 16px", border: "1px solid #f5f0f5" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#c2185b", marginBottom: "10px" }}>⚡ Energy this week</div>
        <canvas ref={canvasRef} width={320} height={120} style={{ width: "100%", height: "120px" }} />
      </div>

      {/* Mood bars */}
      <div style={{ background: "white", borderRadius: "14px", padding: "14px 16px", border: "1px solid #f5f0f5" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#7b1fa2", marginBottom: "10px" }}>💭 Mood this week</div>
        {(moodLog.history || []).length === 0
          ? <div style={{ fontSize: "12px", color: "#bdbdbd", fontStyle: "italic" }}>Log your mood daily to see your trend here.</div>
          : <canvas ref={moodCanvasRef} width={320} height={100} style={{ width: "100%", height: "100px" }} />
        }
      </div>

      {/* AI Smart reminders */}
      <div style={{ background: phaseInfo.color, borderRadius: "14px", padding: "14px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: phaseInfo.textColor }}>✨ Aura's reminders for today</div>
          <button onClick={generateReminders} disabled={loadingReminders}
            style={{ background: "rgba(255,255,255,0.7)", border: "none", borderRadius: "8px", padding: "4px 10px", fontSize: "12px", cursor: "pointer", color: phaseInfo.textColor }}>
            {loadingReminders ? "..." : "↻ Refresh"}
          </button>
        </div>
        {loadingReminders
          ? <div style={{ fontSize: "13px", color: "#9e9e9e", fontStyle: "italic" }}>Aura is thinking... 💭</div>
          : reminders.map((r, i) => (
            <div key={i} style={{ fontSize: "13px", color: "#424242", padding: "8px 10px", background: "rgba(255,255,255,0.6)", borderRadius: "8px", marginBottom: "6px", lineHeight: 1.5 }}>
              {r}
            </div>
          ))
        }
      </div>

      {/* Next cycle prediction */}
      <div style={{ background: "white", borderRadius: "14px", padding: "14px 16px", border: "1px solid #f5f0f5" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#424242", marginBottom: "10px" }}>🔮 Next cycle prediction</div>
        <div style={{ display: "flex", gap: "6px" }}>
          {["Menstrual", "Follicular", "Ovulation", "Luteal"].map((p, i) => {
            const start = new Date(nextPeriod);
            start.setDate(start.getDate() + [0, 6, 14, 17][i]);
            return (
              <div key={i} style={{ flex: 1, textAlign: "center", background: ["#fce4ec", "#e8f5e9", "#fff9e6", "#f3e5f5"][i], borderRadius: "8px", padding: "8px 4px" }}>
                <div style={{ fontSize: "14px" }}>{["🌙", "🌱", "☀️", "🍂"][i]}</div>
                <div style={{ fontSize: "9px", color: "#757575", marginTop: "2px" }}>{start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
