"""
FloraMind API Proxy — supports multiple LLM models via Groq free tier.
Models: llama-3.3-70b-versatile, mixtral-8x7b-32768, gemma2-9b-it
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx, os

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")

ALLOWED_MODELS = {
    "llama": "llama-3.3-70b-versatile",
    "mixtral": "mixtral-8x7b-32768",
    "gemma": "gemma2-9b-it",
}

@app.post("/api/chat")
async def proxy_chat(request: Request):
    body = await request.json()
    if not GROQ_API_KEY:
        return JSONResponse({"error": "GROQ_API_KEY not set"}, status_code=500)

    # Support model selection — default to llama
    requested = body.get("model", "llama")
    model = ALLOWED_MODELS.get(requested, ALLOWED_MODELS["llama"])

    groq_messages = []
    if "system" in body:
        groq_messages.append({"role": "system", "content": body["system"]})
    for msg in body.get("messages", []):
        groq_messages.append({"role": msg["role"], "content": msg["content"]})

    groq_body = {
        "model": model,
        "messages": groq_messages,
        "max_tokens": body.get("max_tokens", 350),
        "temperature": 0.7,
    }

    print(f"-> Groq [{model}]: {len(groq_messages)} messages")

    async with httpx.AsyncClient(timeout=30) as client:
        res = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"},
            json=groq_body,
        )

    print(f"<- Groq: {res.status_code}")
    if res.status_code != 200:
        print(f"   Error: {res.text[:300]}")
        return JSONResponse(res.json(), status_code=res.status_code)

    reply_text = res.json()["choices"][0]["message"]["content"]
    return JSONResponse({"content": [{"type": "text", "text": reply_text}]}, status_code=200)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
