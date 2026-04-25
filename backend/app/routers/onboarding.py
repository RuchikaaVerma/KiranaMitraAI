"""Onboarding & Agent API Router"""
from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import Optional
from app.agents.kirana_agent import agent
import logging, json

router = APIRouter()
logger = logging.getLogger(__name__)


class StartOnboardingRequest(BaseModel):
    owner_name: str
    phone: str
    shop_name: str
    shop_address: str
    loan_amount_requested: float = 500000
    language: str = "hi"


class AgentMessageRequest(BaseModel):
    session_id: str
    message: str


@router.post("/start")
async def start_onboarding(request: StartOnboardingRequest):
    """Start a new AI onboarding session"""
    session_id = agent.create_session(request.model_dump())
    session = agent.get_session(session_id)
    greeting = agent.get_greeting(session)
    first_question = agent.get_next_question(session)
    if first_question:
        q_text = agent.format_question(first_question, request.language)
        opening_message = f"{greeting}\n\n{q_text}"
    else:
        opening_message = greeting

    session["messages"].append({
        "role": "assistant",
        "content": opening_message,
        "timestamp": __import__("datetime").datetime.utcnow().isoformat()
    })

    return {
        "success": True,
        "session_id": session_id,
        "message": opening_message,
        "total_questions": 7,
        "current_question": 1
    }


@router.post("/message")
async def send_message(request: AgentMessageRequest):
    """Send a message to the AI agent and get response"""
    session = agent.get_session(request.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    response = agent.process_answer(request.session_id, request.message)
    return {"success": True, **response}


@router.get("/session/{session_id}")
async def get_session(session_id: str):
    """Get current onboarding session state"""
    session = agent.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"success": True, "data": session}


@router.get("/session/{session_id}/pre-result")
async def pre_result_message(session_id: str):
    """Get the pre-result suspense message"""
    msg = agent.generate_pre_result_message(session_id)
    return {"success": True, "message": msg}


@router.websocket("/ws/{session_id}")
async def websocket_onboarding(websocket: WebSocket, session_id: str):
    """WebSocket endpoint for real-time agent conversation"""
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            message = payload.get("message", "")
            response = agent.process_answer(session_id, message)
            await websocket.send_json({"success": True, **response})
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected: {session_id}")
    except Exception as e:
        await websocket.send_json({"error": str(e)})
