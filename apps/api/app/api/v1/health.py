from __future__ import annotations

from fastapi import APIRouter, Depends

from rag_core.config import Settings

from app.core.config import ApiSettings
from app.core.dependencies import get_api_config, get_settings
from app.schemas.common import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health(
    settings: Settings = Depends(get_settings),
    api: ApiSettings = Depends(get_api_config),
) -> HealthResponse:
    if settings.llm_provider == "ollama":
        llm_model = settings.ollama_model
    elif settings.llm_provider == "groq":
        llm_model = settings.groq_model
    else:
        llm_model = settings.openai_model
    return HealthResponse(
        status="ok",
        version=api.api_version,
        rag_root=str(settings.repo_root),
        llm_provider=settings.llm_provider,
        llm_model=llm_model,
        embedding_model=settings.embedding_model,
    )
