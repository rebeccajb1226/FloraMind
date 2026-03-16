"""
FloraMind Menstrual Cycle Intelligence Model
Calculates phase, energy predictions, and scheduling recommendations.
"""

from datetime import date, timedelta
from typing import Optional

PHASE_CONFIG = {
    "menstrual": {
        "days": (1, 5),
        "energy": "low",
        "color": "#fce4ec",
        "emoji": "🌙",
        "label": "Rest Phase",
        "schedule_advice": "Keep only essential tasks. Protect your energy.",
        "task_load": "light",
        "best_for": ["rest", "gentle walks", "journaling", "creative reflection"],
        "avoid": ["high-pressure meetings", "important decisions", "intense workouts"]
    },
    "follicular": {
        "days": (6, 13),
        "energy": "rising",
        "color": "#e8f5e9",
        "emoji": "🌱",
        "label": "Rising Energy",
        "schedule_advice": "Great time for new projects and learning.",
        "task_load": "medium",
        "best_for": ["starting new projects", "brainstorming", "networking", "learning"],
        "avoid": []
    },
    "ovulation": {
        "days": (14, 16),
        "energy": "peak",
        "color": "#fff9e6",
        "emoji": "☀️",
        "label": "Peak Energy",
        "schedule_advice": "Schedule your most important tasks and meetings today.",
        "task_load": "heavy",
        "best_for": ["presentations", "job interviews", "difficult conversations", "big decisions"],
        "avoid": []
    },
    "luteal": {
        "days": (17, 28),
        "energy": "declining",
        "color": "#f3e5f5",
        "emoji": "🍂",
        "label": "Wind Down",
        "schedule_advice": "Focus on detail-oriented tasks. Practice self-care.",
        "task_load": "medium",
        "best_for": ["detail work", "editing", "organizing", "self-care routines"],
        "avoid": ["new commitments", "major decisions in last few days"]
    }
}


def get_current_phase(last_period: date, cycle_length: int = 28) -> dict:
    today = date.today()
    days_since = (today - last_period).days % cycle_length
    cycle_day = days_since + 1

    for phase_name, config in PHASE_CONFIG.items():
        start, end = config["days"]
        if start <= cycle_day <= end:
            return {
                "phase": phase_name,
                "cycle_day": cycle_day,
                "days_into_phase": cycle_day - start,
                **config
            }
    
    # Default to luteal if beyond range
    return {"phase": "luteal", "cycle_day": cycle_day, **PHASE_CONFIG["luteal"]}


def get_week_forecast(last_period: date, cycle_length: int = 28) -> list:
    """Returns a 7-day energy and phase forecast starting from today."""
    forecast = []
    for i in range(7):
        day = date.today() + timedelta(days=i)
        days_since = (day - last_period).days % cycle_length
        cycle_day = days_since + 1
        
        phase = "luteal"
        for phase_name, config in PHASE_CONFIG.items():
            start, end = config["days"]
            if start <= cycle_day <= end:
                phase = phase_name
                break
        
        forecast.append({
            "date": str(day),
            "day_name": day.strftime("%A"),
            "cycle_day": cycle_day,
            "phase": phase,
            "energy": PHASE_CONFIG[phase]["energy"],
            "color": PHASE_CONFIG[phase]["color"],
            "emoji": PHASE_CONFIG[phase]["emoji"],
            "recommended_load": PHASE_CONFIG[phase]["task_load"]
        })
    
    return forecast


def score_task_day_fit(task_priority: str, phase: str) -> str:
    """
    Scores how well a task priority fits the current cycle phase.
    Returns: 'perfect', 'okay', or 'reschedule'
    """
    energy = PHASE_CONFIG[phase]["energy"]
    
    if task_priority == "high" and energy == "peak":
        return "perfect"
    elif task_priority == "high" and energy == "low":
        return "reschedule"
    elif task_priority == "low" and energy == "low":
        return "perfect"
    elif task_priority == "low" and energy == "peak":
        return "okay"
    return "okay"
