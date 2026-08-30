from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os
import uvicorn

from agent import github_card_agent
from google.adk import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.memory import InMemoryMemoryService
from google.genai.types import Content, Part

app = FastAPI(title="GitHub Dev Card Generator API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set up ADK Services and Runner
session_service = InMemorySessionService()
memory_service = InMemoryMemoryService()
runner = Runner(
    app_name="github_card_app",
    agent=github_card_agent,
    session_service=session_service,
    memory_service=memory_service
)

# Ensure static directory exists
STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
CARDS_DIR = os.path.join(STATIC_DIR, "cards")
os.makedirs(CARDS_DIR, exist_ok=True)

# Mount static files
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

class GenerateRequest(BaseModel):
    username: str

@app.post("/generate")
async def generate_card(request: GenerateRequest):
    username = request.username
    session_id = f"session_{username}"
    try:
        # Create session if it doesn't exist, ignore if it does
        try:
            await session_service.create_session(
                app_name="github_card_app",
                user_id="default_user",
                session_id=session_id
            )
        except Exception:
            # Session likely already exists, which is fine
            pass
            
        # Run the agent through the runner
        # Note: In a real streaming scenario, we'd use runner.run_stream
        # For simplicity and to return the final result as requested:
        events = runner.run_async(
            new_message=Content(role="user", parts=[Part(text=f"Generate a dev card for {username}")]),
            session_id=session_id,
            user_id="default_user"
        )
        
        agent_response_text = ""
        async for event in events:
            if hasattr(event, "content") and getattr(event, "content") is not None:
                content = event.content
                if hasattr(content, "parts") and content.parts:
                    for part in content.parts:
                        if hasattr(part, "text") and part.text:
                            agent_response_text += part.text
        
        # The agent's final tool call (save_card) returns the relative URL.
        # We can also check the filesystem or the response text.
        card_url = f"/static/cards/{username}.html"
        card_path = os.path.join(CARDS_DIR, f"{username}.html")
        
        if not os.path.exists(card_path):
            raise HTTPException(status_code=500, detail="Card generation failed to save file.")
            
        with open(card_path, "r") as f:
            html_content = f.read()
            
        return {
            "status": "success",
            "username": username,
            "card_url": card_url,
            "html": html_content,
            "agent_response": agent_response_text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/card/{username}")
async def get_card(username: str):
    file_path = os.path.join(CARDS_DIR, f"{username}.html")
    if os.path.exists(file_path):
        return FileResponse(file_path)
    raise HTTPException(status_code=404, detail="Card not found")

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8080))
    uvicorn.run(app, host="0.0.0.0", port=port)
