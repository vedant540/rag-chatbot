from __future__ import annotations

from functools import lru_cache

from fastapi import Depends

from rag_core.config import Settings as RagSettings
from rag_core.metadata.store import MetadataStore

from app.core.config import ApiSettings, get_api_settings, get_rag_settings_cached
from app.services.chat import ChatService
from app.services.collections import CollectionsService
from app.services.documents import DocumentsService
from app.services.ingestion import IngestionService


def get_settings() -> RagSettings:
    return get_rag_settings_cached()


def get_api_config() -> ApiSettings:
    return get_api_settings()


def get_metadata_store(settings: RagSettings = Depends(get_settings)) -> MetadataStore:
    settings.ensure_storage_dirs()
    return MetadataStore(settings.metadata_db_path)


@lru_cache
def _collections_service() -> CollectionsService:
    return CollectionsService()


@lru_cache
def _documents_service() -> DocumentsService:
    return DocumentsService()


@lru_cache
def _ingestion_service() -> IngestionService:
    return IngestionService()


@lru_cache
def _chat_service() -> ChatService:
    return ChatService()


def get_collections_service() -> CollectionsService:
    return _collections_service()


def get_documents_service() -> DocumentsService:
    return _documents_service()


def get_ingestion_service() -> IngestionService:
    return _ingestion_service()


def get_chat_service() -> ChatService:
    return _chat_service()
