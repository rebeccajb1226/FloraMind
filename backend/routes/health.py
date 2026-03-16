from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class HealthQuery(BaseModel):
    symptoms: list[str]
    cycle_phase: str = "unknown"
    duration_days: int = 1

FIRST_AID_MAP = {
    "headache": {
        "first_aid": "Rest in a quiet, dark room. Drink water — dehydration is the #1 cause. A cold or warm compress on your forehead can help.",
        "see_doctor_if": "Headache is severe, sudden, or comes with fever, stiff neck, or vision changes.",
        "cycle_note": "Headaches are very common during the luteal and menstrual phases due to hormone changes."
    },
    "cramps": {
        "first_aid": "Apply a heating pad to your lower abdomen. Gentle walking or yoga can help. Ibuprofen (if you can take it) is effective.",
        "see_doctor_if": "Cramps are so severe they prevent you from daily activities, or you have very heavy bleeding.",
        "cycle_note": "Most common in the menstrual phase. Usually peaks on days 1-2."
    },
    "fatigue": {
        "first_aid": "Rest when you can. Eat iron-rich foods like spinach and lentils. Stay hydrated. Avoid skipping meals.",
        "see_doctor_if": "Fatigue has lasted more than 2 weeks with no improvement despite rest.",
        "cycle_note": "Very common in the menstrual and late luteal phases. Your body is working hard."
    },
    "anxiety": {
        "first_aid": "Try box breathing: inhale 4 counts, hold 4, exhale 4, hold 4. Repeat 5 times. Call a trusted person.",
        "see_doctor_if": "Anxiety is interfering with daily life or you're having panic attacks.",
        "cycle_note": "Anxiety often peaks in the late luteal phase (days 21-28). It usually improves after your period starts."
    },
    "back pain": {
        "first_aid": "Apply heat to the lower back. Gentle stretching. Avoid sitting in one position for long periods.",
        "see_doctor_if": "Pain radiates down the leg, or comes with numbness or weakness.",
        "cycle_note": "Lower back pain is common during menstruation due to uterine contractions."
    }
}

@router.post("/first-aid")
def get_first_aid(query: HealthQuery):
    responses = []
    for symptom in query.symptoms:
        symptom_lower = symptom.lower()
        for key, info in FIRST_AID_MAP.items():
            if key in symptom_lower:
                responses.append({
                    "symptom": symptom,
                    "matched_condition": key,
                    **info,
                    "phase_context": info["cycle_note"] if query.cycle_phase != "unknown" else None
                })
                break
        else:
            responses.append({
                "symptom": symptom,
                "matched_condition": "general",
                "first_aid": "Rest, stay hydrated, and monitor your symptoms. If they worsen, please see a doctor.",
                "see_doctor_if": "Symptoms worsen or last more than 3 days.",
                "phase_context": None
            })
    
    urgent = any(s.get("matched_condition") == "general" for s in responses)
    
    return {
        "responses": responses,
        "urgent_referral": urgent,
        "message": "Please remember this is general guidance only. Always consult a qualified doctor for diagnosis."
    }

@router.get("/find-doctor")
def find_doctor_resources():
    return {
        "resources": [
            {"name": "Practo", "url": "https://www.practo.com", "type": "Online consultation"},
            {"name": "eSanjeevani (Free Govt)", "url": "https://esanjeevaniopd.in", "type": "Free government telemedicine"},
            {"name": "1mg", "url": "https://www.1mg.com", "type": "Doctor consultation + medicines"},
        ],
        "emergency": "If this is an emergency, call 112 (India national emergency number)"
    }
