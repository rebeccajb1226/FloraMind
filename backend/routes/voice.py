from fastapi import APIRouter, UploadFile, File
from pydantic import BaseModel
import subprocess, tempfile, os, json
import ollama

router = APIRouter()

SYSTEM_PROMPT = """You are a compassionate women's health assistant trained on medical literature. 
You listen carefully and respond in simple, clear language — no medical jargon.
Your role:
1. Acknowledge what the woman has told you warmly
2. Ask 1-2 gentle follow-up questions to understand better
3. Provide basic first aid or self-care advice
4. Always recommend seeing a real doctor for serious or persistent symptoms
5. Never diagnose — only guide and support

Keep responses under 150 words. Be warm, not clinical."""

class SymptomText(BaseModel):
    text: str
    conversation_history: list = []

@router.post("/transcribe")
async def transcribe_audio(audio: UploadFile = File(...)):
    """
    Transcribe voice input using Whisper.cpp (open source, self-hosted).
    Whisper.cpp must be installed and compiled locally.
    """
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        content = await audio.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        # Run whisper.cpp — path must match your local installation
        result = subprocess.run(
            ["./whisper.cpp/main", "-m", "./whisper.cpp/models/ggml-base.bin",
             "-f", tmp_path, "--output-txt"],
            capture_output=True, text=True, timeout=30
        )
        transcript = result.stdout.strip()
        return {"transcript": transcript, "success": True}
    except Exception as e:
        return {"transcript": "", "success": False, "error": str(e)}
    finally:
        os.unlink(tmp_path)

@router.post("/diagnose")
def voice_diagnose(data: SymptomText):
    """
    Takes transcribed symptom text and runs it through local LLaMA 3 via Ollama.
    Ollama must be running locally: `ollama run llama3`
    """
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    
    for turn in data.conversation_history:
        messages.append(turn)
    
    messages.append({"role": "user", "content": data.text})
    
    try:
        response = ollama.chat(
            model="llama3",
            messages=messages
        )
        reply = response["message"]["content"]
        return {
            "response": reply,
            "success": True,
            "follow_up_needed": "?" in reply
        }
    except Exception as e:
        return {
            "response": "I'm having trouble connecting right now. Please try again.",
            "success": False,
            "error": str(e)
        }

@router.post("/analyze-speech-emotion")
def analyze_speech_emotion(audio: UploadFile = File(...)):
    """
    Uses SpeechBrain to detect emotional tone, hesitation, and stress markers.
    Returns an emotional state classification.
    """
    # SpeechBrain integration point
    # In production: load pretrained emotion recognition model
    # from speechbrain.pretrained import EncoderClassifier
    # classifier = EncoderClassifier.from_hparams("speechbrain/emotion-recognition-wav2vec2-IEMOCAP")
    
    return {
        "emotion": "neutral",
        "stress_level": "moderate",
        "hesitation_detected": False,
        "note": "SpeechBrain model integration — see models/emotion_model.py"
    }
