from __future__ import annotations

from pydantic import Field

from app.schemas.common import APIModel


class CollectionSummary(APIModel):
    id: str
    display_name: str
    documents_dir: str
    source: str = Field(description="filesystem | registry")
    created_at: str | None = None


class CollectionsListResponse(APIModel):
    collections: list[CollectionSummary]
    count: int
