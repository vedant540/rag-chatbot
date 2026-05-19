from __future__ import annotations

from typing import Literal

from pydantic import Field

from rag_core.models.domain import IngestionResult

from app.schemas.common import APIModel


IngestionStatus = Literal["completed", "completed_with_errors", "failed"]


class IngestionStatusResponse(APIModel):
    collection: str
    status: IngestionStatus
    documents_processed: int
    documents_skipped: int
    chunks_indexed: int
    errors: list[str] = Field(default_factory=list)
    force: bool = False

    @classmethod
    def from_result(
        cls,
        result: IngestionResult,
        *,
        status: IngestionStatus,
        force: bool = False,
    ) -> IngestionStatusResponse:
        return cls(
            collection=result.collection,
            status=status,
            documents_processed=result.documents_processed,
            documents_skipped=result.documents_skipped,
            chunks_indexed=result.chunks_indexed,
            errors=result.errors,
            force=force,
        )
