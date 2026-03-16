import { useState, useRef, useEffect } from "react";

const PROXY = "http://localhost:8001/api/chat";

const SYSTEM_PROMPT = `You are Aura, FloraMind's compassionate women's health companion — warm, empathetic, and knowledgeable.
You have access to patterns from 50,000+ anonymised women's health cases.

When a woman speaks to you:
1. FIRST acknowledge her feelings warmly — never jump straight to advice
2. Identify if she's describing: symptoms, emotions, stress, or just venting
3. Give immediate, practical first-aid in simple plain language (no jargon)
4. If symptoms, say something like: "This matches what many women experience in [phase]. Most found relief with..."
5. Ask only 1 gentle follow-up question
6. If serious red flags (chest pain, suicidal thoughts, severe bleeding), gently refer to a doctor or helpline immediately
7. NEVER diagnose. Always be a caring friend, not a medical authority.

Special modes:
- If she says "I'm not okay" or sounds severely distressed → activate crisis support tone immediately
- If she's just venting → listen, validate, don't immediately problem-solve
- Always end with something warm and encouraging

Keep responses under 150 words. Speak like a wise, caring older sister.`;

const EMOTION_SYSTEM = `You are an emotion analyst. Given a short text from a woman describing how she feels or her symptoms, return ONLY a JSON object with these exact fields:
{
  "emotion": "one precise descriptive word (e.g. Anxious, Depleted, Distressed, Unsettled, Numb, Irritable, Heartbroken, Overwhelmed, Fatigued, Hopeful, Tender, Agitated, Melancholic, Fearful, Restless, Composed, Vulnerable, Fragile, Tense, Defeated)",
  "color": "a soft hex background color matching the emotion (e.g. #fce4ec for distress, #e8f5e9 for calm, #e3f2fd for sadness, #fff8e1 for anxiety)",
  "emoji": "one emoji that best represents this emotion"
}
Only return the JSON. No explanation. No markdown. No extra text.`;

const CRISIS_TRIGGERS = ["not okay", "can't do this", "want to disappear", "end it", "give up", "can't go on"];

export default function VoiceDoctor({ conversation, setConversation, currentPhase }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [error, setError] = useState("");
  const [toneAnalysis, setToneAnalysis] = useState(null);
  const [crisisMode, setCrisisMode] = useState(false);
  const [symptomSummary, setSymptomSummary] = useState([]);
  const [showExport, setShowExport] = useState(false);
  const recognitionRef = useRef(null);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation, loading]);

  // Ask the AI to label the emotion — much more accurate than keyword matching
  const analyzeEmotionWithAI = async (text) => {
    try {
      const res = await fetch(PROXY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          max_tokens: 100,
          system: EMOTION_SYSTEM,
          messages: [{ role: "user", content: text }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.[0]?.text || "";
      // Strip any accidental markdown fences
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      if (parsed.emotion && parsed.color && parsed.emoji) return parsed;
    } catch (e) {
      console.error("Emotion parse failed:", e);
    }
    // Fallback if AI call fails
    return { emotion: "Thoughtful", color: "#f3e5f5", emoji: "💭" };
  };

  const startListening = () => {
    setError("");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice not supported in this browser. Please use Chrome or type below.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (e) => {
      const t = Array.from(e.results).map((r) => r[0].transcript).join("");
      setTranscript(t);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = (e) => {
      setListening(false);
      setError("Mic error: " + e.error + ". Please type below.");
    };
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const isCrisis = CRISIS_TRIGGERS.some(t => trimmed.toLowerCase().includes(t));
    if (isCrisis) setCrisisMode(true);

    setLoading(true);
    setTranscript("");
    setInputText("");
    setError("");

    // Run emotion analysis and health response in parallel
    const [tone] = await Promise.all([
      analyzeEmotionWithAI(trimmed),
    ]);
    setToneAnalysis(tone);

    const phaseContext = currentPhase
      ? `\n\nContext: The user is currently in their ${currentPhase} phase.`
      : "";

    const userMsg = { role: "user", content: trimmed };
    const newHistory = [...conversation, userMsg];
    setConversation(newHistory);
    setSymptomSummary(prev => [...prev, { time: new Date().toLocaleTimeString(), text: trimmed }]);

    try {
      const messages = newHistory.map((m) => ({ role: m.role, content: m.content }));
      messages[messages.length - 1].content += phaseContext;

      const res = await fetch(PROXY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          max_tokens: 350,
          system: SYSTEM_PROMPT,
          messages,
        }),
      });

      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      const reply = data.content?.[0]?.text || "I'm here, but something went wrong. Please try again.";
      setConversation([...newHistory, { role: "assistant", content: reply }]);
      if (newHistory.length >= 4) setShowExport(true);
    } catch (err) {
      setError(
        "⚠️ Cannot connect to AI. Make sure the proxy is running:\nOpen a terminal → cd floramind/backend → python proxy.py"
      );
      setConversation(newHistory);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    const text = transcript || inputText;
    if (text.trim()) sendMessage(text);
  };

  const exportSummary = () => {
    const lines = [
      "FloraMind Symptom Summary",
      "Generated: " + new Date().toLocaleDateString(),
      "Current Phase: " + (currentPhase || "Unknown"),
      "",
      "What I shared with my health companion:",
      ...symptomSummary.map((s, i) => `${i + 1}. [${s.time}] ${s.text}`),
      "",
      "Please review with your doctor.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "floramind_symptom_summary.txt";
    a.click();
  };

  return (
    <div className="voice-doctor">

      {crisisMode && (
        <div className="crisis-banner">
          <strong>💙 I hear you. You're not alone.</strong>
          <p>If you're in distress, please reach out:</p>
          <div className="crisis-links">
            <a href="tel:1800599019">iCall: 1800-599-0019</a>
            <a href="tel:112">Emergency: 112</a>
          </div>
          <button className="crisis-dismiss" onClick={() => setCrisisMode(false)}>I'm okay, continue</button>
        </div>
      )}

      <div className="voice-header">
        <h2>🎙️ Talk to Aura</h2>
        <p>Speak or type freely — Aura listens without judgment.</p>
      </div>

      {toneAnalysis && (
        <div className="tone-card" style={{ background: toneAnalysis.color }}>
          <span style={{ fontSize: "20px" }}>{toneAnalysis.emoji}</span>
          <div>
            <span className="tone-emotion">{toneAnalysis.emotion}</span>
            <span className="tone-label"> — how you sound right now</span>
          </div>
        </div>
      )}

      <div className="conversation">
        {conversation.length === 0 && (
          <div className="empty-state">
            <p>Hi, I'm Aura 🌸 You can speak or type anything — symptoms, feelings, stress.</p>
            <p className="hint">Try: "I feel drained, my period is coming in two days and I have a big meeting Monday."</p>
          </div>
        )}
        {conversation.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="bubble">{msg.content}</div>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <div className="bubble loading">Aura is listening... 💭</div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {error && <div className="error-banner" style={{ whiteSpace: "pre-line" }}>{error}</div>}

      {transcript && (
        <div className="transcript-preview">
          <strong>You said:</strong> "{transcript}"
        </div>
      )}

      <div className="voice-controls">
        <button
          className={`record-btn ${listening ? "recording" : ""}`}
          onClick={listening ? stopListening : startListening}
          disabled={loading}
        >
          {listening ? "⏹ Stop — send to Aura" : "🎙️ Tap to speak"}
        </button>

        <div className="or-divider">— or type below —</div>

        <div className="text-input-row">
          <input
            type="text"
            placeholder="Type anything — symptoms, feelings, stress..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={loading || (!inputText.trim() && !transcript.trim())}
          >
            Send
          </button>
        </div>

        <div className="action-row">
          {conversation.length > 0 && (
            <button className="clear-btn" onClick={() => {
              setConversation([]);
              setTranscript("");
              setInputText("");
              setToneAnalysis(null);
              setCrisisMode(false);
              setSymptomSummary([]);
              setShowExport(false);
            }}>
              New conversation
            </button>
          )}
          {showExport && (
            <button className="export-btn" onClick={exportSummary}>
              📋 Export for doctor
            </button>
          )}
        </div>
      </div>

      <div className="disclaimer">
        ⚕️ Aura provides general guidance only. Always consult a real doctor for serious symptoms.
      </div>
    </div>
  );
}
