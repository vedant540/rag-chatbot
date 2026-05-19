from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from rag_core.paths import find_repo_root


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    rag_root: Path | None = Field(default=None, validation_alias="RAG_ROOT")
    data_dir: Path | None = Field(default=None, validation_alias="RAG_DATA_DIR")
    chroma_dir: Path | None = Field(default=None, validation_alias="RAG_CHROMA_DIR")
    sqlite_path: Path | None = Field(default=None, validation_alias="RAG_SQLITE_PATH")

    embedding_provider: Literal["local", "openai"] = "local"
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"

    llm_provider: Literal["ollama", "openai","groq"] = "ollama"
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "phi3"
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    openai_embedding_model: str = "text-embedding-3-small"
    groq_api_key: str | None = None
    groq_model: str = "llama-3.1-8b-instant"

    chunk_size: int = 1000
    chunk_overlap: int = 120
    retrieval_top_k: int = 4
    grounding_mode: Literal["strict", "balanced"] = "strict"

    ingest_batch_size: int = 64

    @property
    def repo_root(self) -> Path:
        if self.rag_root:
            return self.rag_root.expanduser().resolve()
        return find_repo_root()

    @property
    def documents_root(self) -> Path:
        if self.data_dir:
            return self.data_dir.expanduser().resolve()
        return self.repo_root / "data" / "documents"

    @property
    def chroma_path(self) -> Path:
        if self.chroma_dir:
            return self.chroma_dir.expanduser().resolve()
        return self.repo_root / "storage" / "chroma"

    @property
    def metadata_db_path(self) -> Path:
        if self.sqlite_path:
            return self.sqlite_path.expanduser().resolve()
        return self.repo_root / "storage" / "rag.db"

    def collection_dir(self, collection: str) -> Path:
        return self.documents_root / collection.lower()

    def ensure_storage_dirs(self) -> None:
        self.chroma_path.mkdir(parents=True, exist_ok=True)
        self.metadata_db_path.parent.mkdir(parents=True, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    root = find_repo_root()
    env_path = root / ".env"
    if env_path.is_file():
        return Settings(_env_file=str(env_path))
    backend_env = root / "backend" / ".env"
    if backend_env.is_file():
        return Settings(_env_file=str(backend_env))
    return Settings()
