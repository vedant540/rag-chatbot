from __future__ import annotations

from typing import Any

from app.schemas.common import APIModel


class DocumentSummary(APIModel):
    document_id: str
    filename: str
    source_path: str
    content_hash: str
    page_count: int
    status: str
    embedding_model: str
    indexed_at: str | None = None
    chunk_count: int = 0

    @classmethod
    def from_row(cls, row: dict[str, Any]) -> DocumentSummary:
        return cls(
            document_id=str(row["id"]),
            filename=str(row["filename"]),
            source_path=str(row["source_path"]),
            content_hash=str(row["content_hash"]),
            page_count=int(row.get("page_count") or 0),
            status=str(row["status"]),
            embedding_model=str(row["embedding_model"]),
            indexed_at=row.get("indexed_at"),
            chunk_count=int(row.get("chunk_count") or 0),
        )


class DocumentsListResponse(APIModel):
    collection: str
    documents: list[DocumentSummary]
    count: int
