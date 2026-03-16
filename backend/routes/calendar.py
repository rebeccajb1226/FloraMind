from fastapi import APIRouter
from pydantic import BaseModel
from datetime import date
from typing import Optional

router = APIRouter()

class CycleData(BaseModel):
    last_period_date: date
    cycle_length: int = 28
    period_duration: int = 5

class TaskItem(BaseModel):
    title: str
    date: date
    priority: str  # "high", "medium", "low"

def get_cycle_phase(last_period: date, today: date, cycle_length: int) -> dict:
    """
    Returns the current menstrual cycle phase and recommended energy level.
    Phases: menstrual (1-5), follicular (6-13), ovulation (14-16), luteal (17-28)
    """
    days_since = (today - last_period).days % cycle_length
    
    if days_since <= 5:
        return {
            "phase": "menstrual",
            "energy": "low",
            "recommendation": "Schedule light tasks only. Rest is productive.",
            "emoji": "🌙",
            "color": "#e8b4b8"
        }
    elif days_since <= 13:
        return {
            "phase": "follicular",
            "energy": "rising",
            "recommendation": "Great time for new projects and creative work.",
            "emoji": "🌱",
            "color": "#b8e8c4"
        }
    elif days_since <= 16:
        return {
            "phase": "ovulation",
            "energy": "peak",
            "recommendation": "Peak energy! Schedule important meetings and presentations.",
            "emoji": "☀️",
            "color": "#f9e4b7"
        }
    else:
        return {
            "phase": "luteal",
            "energy": "declining",
            "recommendation": "Focus on detail work. Avoid high-pressure decisions near end of phase.",
            "emoji": "🍂",
            "color": "#d4b8e8"
        }

@router.post("/cycle-phase")
def calculate_phase(data: CycleData):
    today = date.today()
    phase_info = get_cycle_phase(data.last_period_date, today, data.cycle_length)
    return {"today": str(today), **phase_info}

@router.post("/smart-schedule")
def smart_schedule(cycle: CycleData, tasks: list[TaskItem]):
    """
    Reorders and reschedules tasks based on cycle phase energy levels.
    Heavy tasks → high energy days. Light tasks → low energy days.
    """
    scheduled = []
    for task in tasks:
        phase = get_cycle_phase(cycle.last_period_date, task.date, cycle.cycle_length)
        recommendation = "good_fit" if (
            (phase["energy"] == "peak" and task.priority == "high") or
            (phase["energy"] == "low" and task.priority == "low")
        ) else "consider_rescheduling"
        
        scheduled.append({
            "task": task.title,
            "date": str(task.date),
            "phase": phase["phase"],
            "energy_level": phase["energy"],
            "fit": recommendation,
            "tip": phase["recommendation"]
        })
    
    return {"scheduled_tasks": scheduled}
