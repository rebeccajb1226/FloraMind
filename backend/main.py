from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import calendar, voice, health

app = FastAPI(
    title="FloraMind API",
    description="Adaptive wellness calendar and voice health companion for women",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(calendar.router, prefix="/api/calendar", tags=["Calendar"])
app.include_router(voice.router, prefix="/api/voice", tags=["Voice Doctor"])
app.include_router(health.router, prefix="/api/health", tags=["Health"])

@app.get("/")
def root():
    return {"message": "FloraMind API is running", "status": "ok"}
