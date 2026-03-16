"""
FloraMind Speech Emotion Analysis
Uses SpeechBrain — Apache 2.0 licensed open source library

To activate full emotion detection:
1. pip install speechbrain
2. The model auto-downloads on first use (~200MB)
"""

def analyze_emotion(audio_path: str) -> dict:
    """
    Analyzes speech audio for emotional state using SpeechBrain.
    Returns emotion classification and stress indicators.
    """
    try:
        from speechbrain.pretrained import EncoderClassifier
        
        classifier = EncoderClassifier.from_hparams(
            source="speechbrain/emotion-recognition-wav2vec2-IEMOCAP",
            savedir="pretrained_models/emotion"
        )
        
        out_prob, score, index, text_lab = classifier.classify_file(audio_path)
        
        emotion_map = {
            "hap": "happy",
            "sad": "sad", 
            "ang": "stressed",
            "neu": "neutral",
            "fea": "anxious",
            "dis": "distressed"
        }
        
        detected = emotion_map.get(text_lab[0], "neutral")
        stress_level = "high" if detected in ["stressed", "anxious", "distressed"] else \
                       "moderate" if detected == "sad" else "low"
        
        return {
            "emotion": detected,
            "confidence": float(score),
            "stress_level": stress_level,
            "needs_extra_care": stress_level == "high"
        }
        
    except ImportError:
        # Fallback if SpeechBrain not installed
        return {
            "emotion": "neutral",
            "confidence": 0.0,
            "stress_level": "unknown",
            "needs_extra_care": False,
            "note": "Install speechbrain for emotion detection: pip install speechbrain"
        }
    except Exception as e:
        return {
            "emotion": "unknown",
            "stress_level": "unknown", 
            "needs_extra_care": False,
            "error": str(e)
        }


def get_empathy_modifier(emotion_result: dict) -> str:
    """
    Returns a system prompt modifier based on detected emotion.
    Makes the AI respond with appropriate warmth and care.
    """
    if emotion_result.get("needs_extra_care"):
        return "\n\nIMPORTANT: The user appears to be in distress. Respond with extra warmth and gentleness. Prioritize emotional acknowledgment before giving advice."
    elif emotion_result.get("emotion") == "sad":
        return "\n\nNote: The user sounds sad. Be especially compassionate and validating in your response."
    return ""
