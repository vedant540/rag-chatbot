from __future__ import annotations

import asyncio

from rag_core.config import Settings
from rag_core.metadata.store import MetadataStore

from app.schemas.documents import DocumentSummary


class DocumentsService:
    async def list_documents(
        self,
        metadata: MetadataStore,
        collection_id: str,
    ) -> list[DocumentSummary]:
        rows = await asyncio.to_thread(metadata.list_documents, collection_id.lower())
        return [DocumentSummary.from_row(row) for row in rows]
