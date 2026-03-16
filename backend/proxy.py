"""
FloraMind API Proxy — uses Groq (free tier, no credit card needed).
Run: python proxy.py
Set key first: set GROQ_API_KEY=gsk_xxxxxxx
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

@app.post("/api/chat")
async def proxy_chat(request: Request):
    body = await request.json()

    if not GROQ_API_KEY:
        return JSONResponse({"error": "GROQ_API_KEY not set"}, status_code=500)

    # Groq uses OpenAI-compatible format
    # Convert Anthropic-style system prompt to messages array
    groq_messages = []
    if "system" in body:
        groq_messages.append({"role": "system", "content": body["system"]})
    for msg in body.get("messages", []):
        groq_messages.append({"role": msg["role"], "content": msg["content"]})

    groq_body = {
        "model": "llama-3.3-70b-versatile",  # Free, fast, excellent for health conversations
        "messages": groq_messages,
        "max_tokens": body.get("max_tokens", 350),
        "temperature": 0.7,
    }

    print(f"-> Groq: {len(groq_messages)} messages")

    async with httpx.AsyncClient(timeout=30) as client:
        res = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json=groq_body,
        )

    print(f"<- Groq: {res.status_code}")
    if res.status_code != 200:
        print(f"   Error: {res.text[:300]}")
        return JSONResponse(res.json(), status_code=res.status_code)

    # Convert Groq response back to Anthropic-style format
    # so VoiceDoctor.jsx doesn't need any changes
    groq_data = res.json()
    reply_text = groq_data["choices"][0]["message"]["content"]
    anthropic_style = {
        "content": [{"type": "text", "text": reply_text}],
        "role": "assistant",
    }
    return JSONResponse(anthropic_style, status_code=200)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
