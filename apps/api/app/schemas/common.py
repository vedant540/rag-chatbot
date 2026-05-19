from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict


class APIModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")


class HealthResponse(APIModel):
    status: str
    version: str
    rag_root: str
    llm_provider: str
    llm_model: str
    embedding_model: str


class MessageResponse(APIModel):
    message: str
    details: dict[str, Any] | None = None
