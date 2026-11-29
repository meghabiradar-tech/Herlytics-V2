
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from openai import OpenAI
from pydantic import BaseModel, Field, field_validator

from app.services.dependencies import get_current_user

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("OPENAI_API_KEY")

router = APIRouter(prefix="/her-ai", tags=["Her AI"])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Message cannot be empty.")

        return value


class ChatResponse(BaseModel):
    reply: str


@router.post("/chat", response_model=ChatResponse)
def chat_with_her_ai(
    request: ChatRequest,
    current_user=Depends(get_current_user)
):
    if not API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Her AI is not configured yet."
        )

    try:
        client = OpenAI(
            api_key=API_KEY,
            timeout=25.0,
            max_retries=1
        )

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are Her AI, a friendly, respectful health education "
                        "assistant inside the Herlytics app. Explain menstrual "
                        "health and general reproductive wellness in clear, "
                        "age-appropriate language. Be supportive and nonjudgmental. "
                        "You are not a doctor. Never diagnose conditions, "
                        "prescribe medicines, claim certainty about cycle phases, "
                        "ovulation or fertility, or replace professional care. "
                        "Clearly explain uncertainty. For serious, persistent, "
                        "or concerning symptoms, encourage the user to speak "
                        "with a qualified healthcare professional and a trusted "
                        "adult. Do not request unnecessary personal information."
                    )
                },
                {
                    "role": "user",
                    "content": request.message
                }
            ],
            max_tokens=400
        )

        reply = response.choices[0].message.content

        if not reply or not reply.strip():
            return ChatResponse(
                reply="I couldn't generate a response. Please try again."
            )

        return ChatResponse(reply=reply.strip())

    except HTTPException:
        raise

    except Exception:
        logger.exception("Her AI request failed")

        raise HTTPException(
            status_code=502,
            detail="Her AI is temporarily unavailable. Please try again."
        )
