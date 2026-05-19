from __future__ import annotations

import logging

from langchain_core.documents import Document

from rag_core.config import Settings
from rag_core.embeddings.providers import build_embeddings
from rag_core.models.domain import ChunkMetadata, RetrievalHit
from rag_core.vectorstore.chroma_store import get_chroma_store

logger = logging.getLogger(__name__)

_RETRIEVER_CACHE: dict[tuple[str, str, str, str, str | None, str], "CollectionRetriever"] = {}


def _metadata_from_doc(doc: Document) -> ChunkMetadata:
    meta = doc.metadata
    return ChunkMetadata(
        document_id=str(meta["document_id"]),
        chunk_index=int(meta["chunk_index"]),
        collection=str(meta["collection"]),
        filename=str(meta["filename"]),
        source_path=str(meta["source_path"]),
        page_start=int(meta["page_start"]),
        page_end=int(meta["page_end"]),
        content_hash=str(meta["content_hash"]),
        embedding_model=str(meta["embedding_model"]),
        indexed_at=str(meta["indexed_at"]),
    )


def _dedupe_and_diversify(hits: list[RetrievalHit], k: int) -> list[RetrievalHit]:
    """Prefer top-scoring chunks while avoiding repeated adjacent context."""
    selected: list[RetrievalHit] = []
    deferred: list[RetrievalHit] = []
    seen_exact: set[tuple[str, str]] = set()

    for hit in hits:
        exact_key = (hit.metadata.document_id, hit.metadata.content_hash)
        if exact_key in seen_exact:
            continue
        seen_exact.add(exact_key)

        is_adjacent = any(
            hit.metadata.document_id == existing.metadata.document_id
            and abs(hit.metadata.chunk_index - existing.metadata.chunk_index) <= 1
            for existing in selected
        )
        if is_adjacent:
            deferred.append(hit)
            continue

        selected.append(hit)
        if len(selected) >= k:
            return selected

    for hit in deferred:
        selected.append(hit)
        if len(selected) >= k:
            break

    return selected


class CollectionRetriever:
    """Collection-scoped similarity search. No subject-specific keyword filters."""

    def __init__(self, settings: Settings, collection: str) -> None:
        self.settings = settings
        self.collection = collection.lower()
        self.embedding = build_embeddings(settings)
        self.store = get_chroma_store(settings, self.collection, self.embedding)

    def retrieve(self, query: str, top_k: int | None = None) -> list[RetrievalHit]:
        k = top_k or self.settings.retrieval_top_k
        fetch_k = max(k, min(k * 3, 20))
        results = self.store.similarity_search_with_scores(query, k=fetch_k)
        hits: list[RetrievalHit] = []
        for doc, distance in results:
            score = 1.0 / (1.0 + float(distance))
            meta = _metadata_from_doc(doc)
            hits.append(
                RetrievalHit(
                    chroma_id=meta.chroma_id,
                    content=doc.page_content,
                    score=score,
                    metadata=meta,
                )
            )
        return _dedupe_and_diversify(hits, k)


def get_collection_retriever(settings: Settings, collection: str) -> CollectionRetriever:
    normalized_collection = collection.lower()
    embedding_model = (
        settings.openai_embedding_model
        if settings.embedding_provider == "openai"
        else settings.embedding_model
    )
    key = (
        str(settings.chroma_path),
        normalized_collection,
        settings.embedding_provider,
        embedding_model,
        settings.openai_api_key if settings.embedding_provider == "openai" else None,
        str(settings.retrieval_top_k),
    )
    cached = _RETRIEVER_CACHE.get(key)
    if cached is not None:
        logger.info("Retriever cache hit collection=%s", normalized_collection)
        return cached

    logger.info("Retriever cache miss collection=%s", normalized_collection)
    retriever = CollectionRetriever(settings, normalized_collection)
    _RETRIEVER_CACHE[key] = retriever
    return retriever
