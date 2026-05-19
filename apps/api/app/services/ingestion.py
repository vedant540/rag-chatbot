from __future__ import annotations

import asyncio
import logging

from rag_core.config import Settings
from rag_core.ingestion.pipeline import IngestionPipeline
from rag_core.models.domain import IngestionResult

from app.schemas.ingestion import IngestionStatusResponse

logger = logging.getLogger(__name__)


class IngestionService:
    async def ingest_collection(
        self,
        settings: Settings,
        collection_id: str,
        *,
        force: bool = False,
    ) -> IngestionStatusResponse:
        slug = collection_id.lower()
        logger.info("Starting ingestion for collection=%s force=%s", slug, force)

        result: IngestionResult = await asyncio.to_thread(
            self._run_ingestion,
            settings,
            slug,
            force,
        )

        status = "completed" if not result.errors else "completed_with_errors"
        if result.errors and result.chunks_indexed == 0 and result.documents_processed == 0:
            status = "failed"

        logger.info(
            "Ingestion finished collection=%s status=%s processed=%s skipped=%s chunks=%s",
            slug,
            status,
            result.documents_processed,
            result.documents_skipped,
            result.chunks_indexed,
        )

        return IngestionStatusResponse.from_result(result, status=status)

    @staticmethod
    def _run_ingestion(settings: Settings, collection: str, force: bool) -> IngestionResult:
        pipeline = IngestionPipeline(settings)
        return pipeline.ingest_collection(collection, force=force)
