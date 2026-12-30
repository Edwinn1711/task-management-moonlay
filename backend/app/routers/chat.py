from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from google import genai

from app.dependencies import SessionDep, get_current_user
from app.schemas import ChatReply, ChatRequest, ErrorResponse
from app.services.assistant import AssistantError, answer, get_gemini

router = APIRouter(
    prefix="/chat",
    tags=["AI Assistant"],
    dependencies=[Depends(get_current_user)],
    responses={
        401: {"model": ErrorResponse},
        429: {"model": ErrorResponse, "description": "AI request limit reached"},
        502: {"model": ErrorResponse, "description": "The AI service failed"},
        503: {"model": ErrorResponse, "description": "No AI key is set"},
    },
)


@router.post("")
def chat(
    body: ChatRequest,
    session: SessionDep,
    gemini: Annotated[genai.Client | None, Depends(get_gemini)],
) -> ChatReply:
    try:
        return ChatReply(reply=answer(gemini, session, body.messages))
    except AssistantError as error:
        raise HTTPException(error.status_code, str(error)) from error
