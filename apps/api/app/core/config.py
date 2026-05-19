from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from rag_core.config import Settings as RagSettings
from rag_core.config import get_settings as get_rag_settings


class ApiSettings(BaseSettings):
    """HTTP server and API behavior (rag-core owns RAG paths and models)."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    api_title: str = "RAG Chatbot API"
    api_version: str = "1.0.0"
    api_description: str = (
        "Collection-scoped ingestion, retrieval, and grounded chat over local PDF notes."
    )
    api_prefix: str = ""

    host: str = Field(default="127.0.0.1", validation_alias="API_HOST")
    port: int = Field(default=8000, validation_alias="API_PORT")
    log_level: str = Field(default="INFO", validation_alias="API_LOG_LEVEL")
    cors_origins: list[str] = Field(default_factory=list, validation_alias="API_CORS_ORIGINS")

    max_top_k: int = Field(default=50, validation_alias="API_MAX_TOP_K")


@lru_cache
def get_api_settings() -> ApiSettings:
    rag = get_rag_settings()
    env_path = rag.repo_root / ".env"
    if env_path.is_file():
        return ApiSettings(_env_file=str(env_path))
    backend_env = rag.repo_root / "backend" / ".env"
    if backend_env.is_file():
        return ApiSettings(_env_file=str(backend_env))
    return ApiSettings()


def get_rag_settings_cached() -> RagSettings:
    return get_rag_settings()
