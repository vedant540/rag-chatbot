from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


@dataclass(frozen=True)
class DocumentRecord:
    document_id: str
    collection: str
    filename: str
    source_path: str
    content_hash: str
    page_count: int
    status: str
    embedding_model: str
    indexed_at: str | None = None


@dataclass(frozen=True)
class ChunkMetadata:
    document_id: str
    chunk_index: int
    collection: str
    filename: str
    source_path: str
    page_start: int
    page_end: int
    content_hash: str
    embedding_model: str
    indexed_at: str

    @property
    def chroma_id(self) -> str:
        return f"{self.document_id}:{self.chunk_index}"

    def to_chroma_metadata(self) -> dict[str, Any]:
        return {
            "document_id": self.document_id,
            "chunk_index": self.chunk_index,
            "collection": self.collection,
            "filename": self.filename,
            "source_path": self.source_path,
            "page_start": self.page_start,
            "page_end": self.page_end,
            "content_hash": self.content_hash,
            "embedding_model": self.embedding_model,
            "indexed_at": self.indexed_at,
        }


@dataclass(frozen=True)
class RetrievalHit:
    chroma_id: str
    content: str
    score: float
    metadata: ChunkMetadata

    def to_citation(self, cite_index: int) -> Citation:
        return Citation(
            id=f"cite-{cite_index}",
            document_id=self.metadata.document_id,
            title=self.metadata.filename,
            page=self.metadata.page_start,
            snippet=self.content[:400],
            score=self.score,
            chroma_id=self.chroma_id,
        )


@dataclass(frozen=True)
class Citation:
    id: str
    document_id: str
    title: str
    page: int
    snippet: str
    score: float
    chroma_id: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "document_id": self.document_id,
            "title": self.title,
            "page": self.page,
            "snippet": self.snippet,
            "score": self.score,
            "chroma_id": self.chroma_id,
        }


@dataclass
class IngestionResult:
    collection: str
    documents_processed: int = 0
    documents_skipped: int = 0
    chunks_indexed: int = 0
    errors: list[str] = field(default_factory=list)
