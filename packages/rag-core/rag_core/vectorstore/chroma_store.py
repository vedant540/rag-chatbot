from __future__ import annotations

import logging
from typing import Sequence

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings

from rag_core.config import Settings
from rag_core.models.domain import ChunkMetadata

logger = logging.getLogger(__name__)

_STORE_CACHE: dict[tuple[str, str, str, str, str | None], "ChromaStore"] = {}


def _embedding_model_name(settings: Settings) -> str:
    if settings.embedding_provider == "openai":
        return settings.openai_embedding_model
    return settings.embedding_model


class ChromaStore:
    def __init__(
        self,
        settings: Settings,
        collection: str,
        embedding: Embeddings,
    ) -> None:
        self.settings = settings
        self.collection = collection.lower()
        self.embedding = embedding
        settings.ensure_storage_dirs()
        self._store = Chroma(
            collection_name=self.collection,
            embedding_function=embedding,
            persist_directory=str(settings.chroma_path),
        )

    def delete_document_chunks(self, document_id: str) -> None:
        try:
            existing = self._store.get(where={"document_id": document_id})
            ids = existing.get("ids") or []
            if ids:
                self._store._collection.delete(ids=ids)
        except Exception:
            pass

    def upsert_chunks(
        self,
        texts: Sequence[str],
        metadatas: Sequence[ChunkMetadata],
    ) -> int:
        documents = [
            Document(page_content=text, metadata=meta.to_chroma_metadata())
            for text, meta in zip(texts, metadatas, strict=True)
        ]
        ids = [meta.chroma_id for meta in metadatas]
        self._store.add_documents(documents=documents, ids=ids)
        return len(documents)

    def similarity_search_with_scores(
        self,
        query: str,
        k: int,
    ) -> list[tuple[Document, float]]:
        return self._store.similarity_search_with_score(query, k=k)

    def count(self) -> int:
        try:
            return self._store._collection.count()
        except Exception:
            return 0


def get_chroma_store(
    settings: Settings,
    collection: str,
    embedding: Embeddings,
) -> ChromaStore:
    normalized_collection = collection.lower()
    key = (
        str(settings.chroma_path),
        normalized_collection,
        settings.embedding_provider,
        _embedding_model_name(settings),
        settings.openai_api_key if settings.embedding_provider == "openai" else None,
    )
    cached = _STORE_CACHE.get(key)
    if cached is not None:
        logger.info("Chroma store cache hit collection=%s", normalized_collection)
        return cached

    logger.info("Chroma store cache miss collection=%s", normalized_collection)
    store = ChromaStore(settings, normalized_collection, embedding)
    _STORE_CACHE[key] = store
    return store
