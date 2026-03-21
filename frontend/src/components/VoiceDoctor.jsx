import { useState, useRef, useEffect } from "react";

const PROXY = "http://localhost:8001/api/chat";

const SYSTEM_PROMPT = `You are Aura, FloraMind's compassionate women's health companion — warm, empathetic, and knowledgeable.
You have access to patterns from 50,000+ anonymised women's health cases.
When a woman speaks to you:
1. FIRST acknowledge her feelings warmly
2. Give immediate practical first-aid in simple plain language
3. Reference her cycle phase if relevant
4. Ask only 1 gentle follow-up question
5. If serious symptoms, gently refer to a doctor
6. NEVER diagnose. Be a caring friend, not a medical authority.
If she says "I'm not okay" → activate crisis support tone immediately.
Keep responses under 150 words. Speak like a wise, caring older sister.`;

function speakResponse(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.88;
  utterance.pitch = 1.08;
  utterance.volume = 1;
  const loadVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    const preferred = ["Google UK English Female", "Samantha", "Microsoft Zira"];
    for (const name of preferred) {
      const v = voices.find(v => v.name.includes(name));
      if (v) { utterance.voice = v; break; }
    }
    window.speechSynthesis.speak(utterance);
  };
  if (window.speechSynthesis.getVoices().length > 0) {
    loadVoice();
  } else {
    window.speechSynthesis.addEventListener("voiceschanged", loadVoice, { once: true });
  }
}

function analyzeVoiceTone(transcript) {
  const text = transcript.toLowerCase();
  const stressWords = ["can't", "terrible", "awful", "horrible", "worst", "panic", "crying"];
  const sadWords = ["sad", "tired", "exhausted", "hopeless", "drained", "low", "numb"];
  const anxietyWords = ["worried", "anxious", "scared", "overwhelmed", "stressed"];
  if (stressWords.filter(w => text.includes(w)).length >= 2) return { level: "high", label: "High stress detected", color: "#ffebee", emoji: "😰" };
  if (sadWords.filter(w => text.includes(w)).length >= 2) return { level: "sad", label: "Low mood detected", color: "#e8eaf6", emoji: "💙" };
  if (anxietyWords.filter(w => text.includes(w)).length >= 1) return { level: "anxious", label: "Anxiety detected", color: "#fff8e1", emoji: "🌀" };
  return { level: "neutral", label: "Calm", color: "#e8f5e9", emoji: "😊" };
}

const CRISIS_TRIGGERS = ["not okay", "can't do this", "want to disappear", "end it", "give up"];

export default function VoiceDoctor({ conversation, setConversation, currentPhase }) {
  const [inputMode, setInputMode] = useState("voice");
  const [selectedModel, setSelectedModel] = useState("llama");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputTextVal, setInputTextVal] = useState("");
  const [error, setError] = useState("");
  const [toneAnalysis, setToneAnalysis] = useState(null);
  const [crisisMode, setCrisisMode] = useState(false);
  const [symptomSummary, setSymptomSummary] = useState([]);
  const [showExport, setShowExport] = useState(false);
  const [auraSpeaking, setAuraSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation, loading]);

  // Track when Aura is speaking
  useEffect(() => {
    const interval = setInterval(() => {
      setAuraSpeaking(window.speechSynthesis?.speaking || false);
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const startListening = () => {
    setError("");
    setTranscript("");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice not supported in this browser. Please use Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join(" ");
      setTranscript(t);
    };
    recognition.onerror = (e) => {
      if (e.error !== "no-speech") {
        setListening(false);
        setError("Mic error: " + e.error);
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const stopAndSend = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const isCrisis = CRISIS_TRIGGERS.some(t => trimmed.toLowerCase().includes(t));
    if (isCrisis) setCrisisMode(true);
    const tone = analyzeVoiceTone(trimmed);
    setToneAnalysis(tone);
    setLoading(true);
    setTranscript("");
    setInputTextVal("");
    setError("");
    const userMsg = { role: "user", content: trimmed };
    const newHistory = [...conversation, userMsg];
    setConversation(newHistory);
    setSymptomSummary(prev => [...prev, { time: new Date().toLocaleTimeString(), text: trimmed }]);
    try {
      const messages = newHistory.map(m => ({ role: m.role, content: m.content }));
      messages[messages.length - 1].content += currentPhase ? `\n\n[Context: user is in ${currentPhase} phase]` : "";
      const res = await fetch(PROXY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system: SYSTEM_PROMPT, messages, max_tokens: 350, model: selectedModel }),
      });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const reply = data.content?.[0]?.text || "I'm here, but something went wrong. Please try again.";
      setConversation([...newHistory, { role: "assistant", content: reply }]);
      // Speak back only in voice mode
      if (inputMode === "voice") {
        setTimeout(() => speakResponse(reply), 300);
      }
      if (newHistory.length > 3) setShowExport(true);
    } catch {
      setError("⚠️ Cannot reach Aura. Make sure proxy is running:\ncd floramind/backend → set GROQ_API_KEY=... → py proxy.py");
      setConversation(newHistory);
    }
    setLoading(false);
  };

  const handleSend = () => {
    const text = transcript || inputTextVal;
    if (text.trim()) sendMessage(text);
  };

  const exportSummary = () => {
    const lines = ["FloraMind Symptom Summary", "Generated: " + new Date().toLocaleDateString(),
      "Phase: " + (currentPhase || "Unknown"), "",
      ...symptomSummary.map((s, i) => `${i + 1}. [${s.time}] ${s.text}`), "", "Please review with your doctor."];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "floramind_symptoms.txt";
    a.click();
  };

  const resetConversation = () => {
    window.speechSynthesis?.cancel();
    setConversation([]);
    setTranscript("");
    setInputTextVal("");
    setToneAnalysis(null);
    setCrisisMode(false);
    setSymptomSummary([]);
    setShowExport(false);
  };

  return (
    <div className="voice-doctor">

      {/* Mode toggle */}
      <div style={{ display: "flex", gap: "6px", background: "#f5f0f5", borderRadius: "10px", padding: "3px", marginBottom: "12px" }}>
        {["voice", "text"].map(mode => (
          <button key={mode}
            onClick={() => { setInputMode(mode); window.speechSynthesis?.cancel(); }}
            style={{ flex: 1, padding: "9px", borderRadius: "8px", border: "none", cursor: "pointer",
              fontWeight: 600, fontSize: "13px",
              background: inputMode === mode ? "white" : "transparent",
              color: inputMode === mode ? "#c2185b" : "#9e9e9e" }}>
            {mode === "voice" ? "🎙️ Voice — Aura speaks back" : "💬 Text — Aura types back"}
          </button>
        ))}
      </div>


      {/* Model selector */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "8px", flexWrap: "wrap" }}>
        {[
          { key: "llama", label: "LLaMA 3.3", desc: "Warm & recommended" },
          { key: "mixtral", label: "Mixtral", desc: "Analytical" },
          { key: "gemma", label: "Gemma 2", desc: "Lightweight" },
        ].map(m => (
          <button key={m.key} onClick={() => setSelectedModel(m.key)}
            style={{ flex: 1, padding: "7px 6px", borderRadius: "8px", cursor: "pointer",
              border: selectedModel === m.key ? "2px solid #c2185b" : "1px solid #f0e4f0",
              background: selectedModel === m.key ? "#fce4ec" : "white",
              fontSize: "11px", fontWeight: 600,
              color: selectedModel === m.key ? "#c2185b" : "#9e9e9e" }}>
            <div>{m.label}</div>
            <div style={{ fontWeight: 400, fontSize: "10px" }}>{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Crisis banner */}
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
        <p>{inputMode === "voice"
          ? "Speak freely — take your time. Aura will speak back to you."
          : "Type your symptoms — Aura will reply in text."}</p>
      </div>

      {toneAnalysis && (
        <div className="tone-card" style={{ background: toneAnalysis.color }}>
          <span style={{ fontSize: "16px" }}>{toneAnalysis.emoji}</span>
          <span>{toneAnalysis.label}</span>
        </div>
      )}

      {/* Aura speaking indicator */}
      {auraSpeaking && (
        <div style={{ background: "#f3e5f5", borderRadius: "10px", padding: "10px 14px", display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#7b1fa2" }}>
          <span style={{ fontSize: "16px" }}>🔊</span>
          <span>Aura is speaking...</span>
          <button onClick={() => window.speechSynthesis.cancel()}
            style={{ marginLeft: "auto", background: "white", border: "1px solid #ce93d8", borderRadius: "8px", padding: "4px 10px", fontSize: "12px", color: "#7b1fa2", cursor: "pointer" }}>
            Stop
          </button>
        </div>
      )}

      {/* Conversation */}
      <div className="conversation">
        {conversation.length === 0 && (
          <div className="empty-state">
            <p>Hi, I'm Aura 🌸</p>
            <p className="hint">
              {inputMode === "voice"
                ? "Tap Start Speaking, talk as long as you need, then tap Done. I'll speak back to you."
                : "Type anything — symptoms, feelings, stress. I'll reply here."}
            </p>
          </div>
        )}
        {conversation.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="bubble">{msg.content}</div>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <div className="bubble loading">Aura is thinking... 💭</div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {error && <div className="error-banner" style={{ whiteSpace: "pre-line" }}>{error}</div>}

      {transcript && (
        <div className="transcript-preview">
          <div style={{ fontSize: "12px", color: "#9e9e9e", marginBottom: "4px" }}>🎙️ Listening... tap Done when finished</div>
          <div style={{ fontSize: "14px", color: "#424242" }}>"{transcript}"</div>
        </div>
      )}

      <div className="voice-controls">

        {/* VOICE MODE buttons */}
        {inputMode === "voice" && (
          <>
            {!listening ? (
              <button className="record-btn" onClick={startListening} disabled={loading}>
                🎙️ Start speaking
              </button>
            ) : (
              <button className="record-btn recording" onClick={stopAndSend}>
                ✅ Done speaking — send to Aura
              </button>
            )}
            {transcript && !listening && (
              <button className="send-voice-btn" onClick={() => sendMessage(transcript)} disabled={loading}>
                Send to Aura →
              </button>
            )}
          </>
        )}

        {/* TEXT MODE input */}
        {inputMode === "text" && (
          <div className="text-input-row">
            <input
              type="text"
              placeholder="Type anything — symptoms, feelings, stress..."
              value={inputTextVal}
              onChange={e => setInputTextVal(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage(inputTextVal)}
              disabled={loading}
            />
            <button className="send-btn" onClick={() => sendMessage(inputTextVal)}
              disabled={loading || !inputTextVal.trim()}>
              Send
            </button>
          </div>
        )}

        <div className="action-row">
          {conversation.length > 0 && (
            <button className="clear-btn" onClick={resetConversation}>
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
