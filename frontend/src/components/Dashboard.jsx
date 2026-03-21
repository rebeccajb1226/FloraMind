import { useState, useEffect } from "react";

import { useEffect, useState } from "react";

const PHASE_DATA = {
  menstrual: { emoji: "🌙", label: "Rest Phase", color: "#fce4ec", textColor: "#880e4f",
    tip: "Your body is working hard. Iron-rich foods like spinach and lentils will help today.",
    todayMessage: "I've moved your heavy tasks away and kept only what's essential. Rest is productive." },
  follicular: { emoji: "🌱", label: "Rising Energy", color: "#e8f5e9", textColor: "#1b5e20",
    tip: "Estrogen is rising — your memory and focus are sharper than usual. Perfect for learning.",
    todayMessage: "Your energy is building. I've scheduled your creative and planning tasks for today." },
  ovulation: { emoji: "☀️", label: "Peak Energy", color: "#fff9e6", textColor: "#e65100",
    tip: "Peak confidence and communication. Best day for presentations and difficult conversations.",
    todayMessage: "You're at peak energy. I've moved your most important tasks here from earlier this week." },
  luteal: { emoji: "🍂", label: "Wind Down", color: "#f3e5f5", textColor: "#4a148c",
    tip: "Progesterone can cause fatigue. Be kind to yourself and don't skip meals.",
    todayMessage: "Energy is winding down. I've lightened your load and added a rest buffer this afternoon." },
};

const QUOTES = [
  { text: "I am not afraid. I was born to do this.", author: "Joan of Arc" },
  { text: "Above all, be the heroine of your life, not the victim.", author: "Nora Ephron" },
  { text: "The most courageous act is still to think for yourself. Aloud.", author: "Coco Chanel" },
  { text: "I have learned over the years that when one's mind is made up, this diminishes fear.", author: "Rosa Parks" },
  { text: "Do not wait for someone else to come and speak for you. It's you who can change the world.", author: "Malala Yousafzai" },
  { text: "A woman with a voice is, by definition, a strong woman.", author: "Melinda Gates" },
  { text: "You are more powerful than you know; you are beautiful just as you are.", author: "Melissa Etheridge" },
  { text: "I raise up my voice — not so that I can shout, but so that those without a voice can be heard.", author: "Malala Yousafzai" },
  { text: "Life is not measured by the number of breaths we take, but by the moments that take our breath away.", author: "Maya Angelou" },
  { text: "You may encounter many defeats, but you must not be defeated.", author: "Maya Angelou" },
  { text: "Whatever the mind of man can conceive and believe, the mind of a woman can achieve.", author: "Sharon Stouder" },
  { text: "We need women who are so strong they can be gentle.", author: "Ursula K. Le Guin" },
  { text: "Faith is taking the first step even when you don't see the whole staircase.", author: "Martin Luther King Jr." },
  { text: "She is clothed in strength and dignity, and she laughs without fear of the future.", author: "Proverbs 31:25" },
];

const PHASE_TAGS = {
  menstrual: [{ icon: "🌙", text: "Gentle mode on" }, { icon: "✅", text: "Heavy tasks moved" }, { icon: "💆", text: "Rest time added" }],
  follicular: [{ icon: "🌱", text: "Creative tasks scheduled" }, { icon: "📚", text: "Learning window open" }],
  ovulation: [{ icon: "☀️", text: "Peak day" }, { icon: "✅", text: "Big tasks moved here" }, { icon: "🎯", text: "Focus at max" }],
  luteal: [{ icon: "🍂", text: "Load lightened" }, { icon: "💆", text: "Rest buffer added" }, { icon: "🌿", text: "Self-care reminder set" }],
};


function speakBriefing(phase, todayTasks, phaseName) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const taskText = todayTasks.length > 0
    ? `You have ${todayTasks.length} tasks today. Your first task is ${todayTasks[0].title}.`
    : "Your schedule is clear today.";
  const phaseMessages = {
    menstrual: "You are in your rest phase today. I have lightened your load. Be gentle with yourself.",
    follicular: "You are in your rising energy phase. Perfect day for creative work and new ideas.",
    ovulation: "You are at peak energy today. Your best day for big tasks and important meetings.",
    luteal: "You are in your wind down phase. I have protected your afternoon with some rest time.",
  };
  const text = `Good morning. ${phaseMessages[phase] || ""} ${taskText}`;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9;
  utterance.pitch = 1.05;
  utterance.volume = 1;
  // Pick a female voice if available
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(v => v.name.includes("Female") || v.name.includes("Samantha") || v.name.includes("Google UK English Female") || v.name.includes("Microsoft Zira"));
  if (femaleVoice) utterance.voice = femaleVoice;
  window.speechSynthesis.speak(utterance);
}

export default function Dashboard({ lastPeriod, moodLog, profile, cycleLength, currentPhase, tasks, setActiveTab }) {
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const phase = PHASE_DATA[currentPhase] || PHASE_DATA.follicular;
  const todayMood = moodLog?.history?.[0];
  const name = profile?.name || "";

  // Daily quote — pick based on day of year so it changes daily
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const quote = QUOTES[dayOfYear % QUOTES.length];

  // Today's tasks — filter for today
  const [spoken, setSpoken] = useState(false);

  useEffect(() => {
    // Load voices (Chrome needs this)
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener("voiceschanged", () => {});
    }
  }, []);

  const handleSpeak = () => {
    speakBriefing(currentPhase, todayTasks, phase.label);
    setSpoken(true);
  };

  const todayStr = new Date().toDateString();
  const todayTasks = (tasks || []).filter(t => new Date(t.date).toDateString() === todayStr)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const tags = PHASE_TAGS[currentPhase] || [];

  return (
    <div className="dashboard">

      {/* Welcome */}
      <div className="welcome-card" style={{ background: phase.color }}>
        <h2 style={{ color: phase.textColor }}>Good morning{name ? `, ${name}` : ""} {phase.emoji}</h2>
        <p className="date" style={{ color: "#757575" }}>{today}</p>
        <p className="phase-summary" style={{ color: "#424242" }}>
          You are in your <strong style={{ color: phase.textColor }}>{phase.label}</strong> today.
        </p>
      </div>

      {/* Morning briefing button */}
      <div onClick={handleSpeak} style={{ background: spoken ? "#e8f5e9" : phase.color, borderRadius: "14px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", border: `1.5px solid ${phase.color}` }}>
        <span style={{ fontSize: "28px" }}>{spoken ? "🔊" : "🎙️"}</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: "14px", color: phase.textColor }}>
            {spoken ? "Aura is speaking..." : "Tap for your morning briefing"}
          </div>
          <div style={{ fontSize: "12px", color: "#757575" }}>
            {spoken ? "Aura is reading your day out loud" : "Aura will read your phase, tasks and tip aloud"}
          </div>
        </div>
      </div>

      {/* Daily quote */}
      <div style={{ background: "white", borderRadius: "14px", padding: "14px 16px", borderLeft: `4px solid ${phase.color}`, borderTop: "1px solid #f5f0f5", borderRight: "1px solid #f5f0f5", borderBottom: "1px solid #f5f0f5" }}>
        <div style={{ fontSize: "11px", color: "#bdbdbd", marginBottom: "6px", letterSpacing: "0.05em" }}>TODAY'S QUOTE</div>
        <div style={{ fontSize: "14px", color: "#424242", fontStyle: "italic", lineHeight: 1.6, marginBottom: "6px" }}>"{quote.text}"</div>
        <div style={{ fontSize: "12px", color: phase.textColor, fontWeight: 600 }}>— {quote.author}</div>
      </div>

      {/* Your day today */}
      <div style={{ background: "white", borderRadius: "14px", padding: "14px 16px", border: `2px solid ${phase.color}` }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: phase.textColor, marginBottom: "8px" }}>📋 Your day today</div>
        <div style={{ fontSize: "13px", color: "#616161", lineHeight: 1.6, marginBottom: "10px" }}>{phase.todayMessage}</div>

        {/* Today's scheduled tasks */}
        {todayTasks.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "10px" }}>
            {todayTasks.map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", background: "#fafafa", borderRadius: "8px", borderLeft: `3px solid ${t.priority === "high" ? "#c2185b" : t.priority === "medium" ? "#7b1fa2" : "#2e7d32"}` }}>
                {t.time && <span style={{ fontSize: "12px", color: "#9e9e9e", minWidth: "40px", fontWeight: 600 }}>{t.time}</span>}
                <span style={{ fontSize: "13px", color: "#212121", flex: 1 }}>{t.title}</span>
                <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "10px", background: t.priority === "high" ? "#fce4ec" : t.priority === "medium" ? "#f3e5f5" : "#e8f5e9", color: t.priority === "high" ? "#c2185b" : t.priority === "medium" ? "#7b1fa2" : "#2e7d32" }}>{t.priority}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: "12px", color: "#bdbdbd", fontStyle: "italic", marginBottom: "10px" }}>No tasks yet — add them in My Week tab.</div>
        )}

        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {tags.map((tag, i) => (
            <span key={i} style={{ fontSize: "12px", background: phase.color, color: phase.textColor, padding: "4px 10px", borderRadius: "20px" }}>{tag.icon} {tag.text}</span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="quick-stats">
        {[
          { num: phase.emoji, label: "Phase" },
          { num: todayMood ? todayMood.mood : "—", label: todayMood ? "Last mood" : "Log mood" },
          { num: moodLog?.history?.length || 0, label: "Days logged" },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <span className="stat-num">{s.num}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Wellness tip */}
      <div className="todays-tip">
        <h3>Today's Wellness Tip</h3>
        <p>{phase.tip}</p>
      </div>

      {/* Quick actions — now navigate to tabs */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-grid">
          {[
            { emoji: "🎙️", label: "Talk to Aura", tab: "voice" },
            { emoji: "📅", label: "My week", tab: "calendar" },
            { emoji: "💭", label: "Log mood", tab: "mood" },
            { emoji: "✨", label: "Insights", tab: "insights" },
          ].map((a) => (
            <div key={a.tab} className="action-btn" onClick={() => setActiveTab(a.tab)}
              style={{ cursor: "pointer" }}>
              {a.emoji} {a.label}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
