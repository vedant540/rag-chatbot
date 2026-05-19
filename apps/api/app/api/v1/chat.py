from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from rag_core.config import Settings

from app.core.config import ApiSettings
from app.core.dependencies import get_api_config, get_chat_service, get_settings
from app.schemas.chat import ChatRequest, ChatResponseSchema
from app.services.chat import ChatService

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponseSchema)
async def chat(
    body: ChatRequest,
    settings: Settings = Depends(get_settings),
    api: ApiSettings = Depends(get_api_config),
    service: ChatService = Depends(get_chat_service),
) -> ChatResponseSchema | StreamingResponse:
    top_k = body.top_k
    if top_k is not None and top_k > api.max_top_k:
        top_k = api.max_top_k

    if body.stream:
        return StreamingResponse(
            service.stream_chat(
                settings,
                body.collection_id,
                body.query,
                top_k=top_k,
            ),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",
            },
        )

    return await service.chat(
        settings,
        body.collection_id,
        body.query,
        top_k=top_k,
        stream=False,
    )
