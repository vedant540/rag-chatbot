from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from rag_core.config import Settings
from rag_core.metadata.store import MetadataStore

from app.core.dependencies import (
    get_collections_service,
    get_documents_service,
    get_ingestion_service,
    get_metadata_store,
    get_settings,
)
from app.core.exceptions import IngestionFailedError
from app.schemas.collections import CollectionsListResponse
from app.schemas.documents import DocumentsListResponse
from app.schemas.ingestion import IngestionStatusResponse
from app.services.collections import CollectionsService
from app.services.documents import DocumentsService
from app.services.ingestion import IngestionService

router = APIRouter(prefix="/collections", tags=["collections"])


@router.get("", response_model=CollectionsListResponse)
async def list_collections(
    settings: Settings = Depends(get_settings),
    metadata: MetadataStore = Depends(get_metadata_store),
    service: CollectionsService = Depends(get_collections_service),
) -> CollectionsListResponse:
    items = service.list_collections(settings, metadata)
    return CollectionsListResponse(collections=items, count=len(items))


@router.post("/{collection_id}/ingest", response_model=IngestionStatusResponse)
async def ingest_collection(
    collection_id: str,
    force: bool = Query(False, description="Re-index even when file hash is unchanged"),
    settings: Settings = Depends(get_settings),
    metadata: MetadataStore = Depends(get_metadata_store),
    collections: CollectionsService = Depends(get_collections_service),
    ingestion: IngestionService = Depends(get_ingestion_service),
) -> IngestionStatusResponse:
    collections.ensure_collection_exists(settings, metadata, collection_id)
    result = await ingestion.ingest_collection(
        settings,
        collection_id,
        force=force,
    )
    if result.status == "failed":
        raise IngestionFailedError(collection_id.lower(), result.errors)
    return result.model_copy(update={"force": force})


@router.get("/{collection_id}/documents", response_model=DocumentsListResponse)
async def list_documents(
    collection_id: str,
    settings: Settings = Depends(get_settings),
    metadata: MetadataStore = Depends(get_metadata_store),
    collections: CollectionsService = Depends(get_collections_service),
    documents: DocumentsService = Depends(get_documents_service),
) -> DocumentsListResponse:
    slug = collections.ensure_collection_exists(settings, metadata, collection_id)
    rows = await documents.list_documents(metadata, slug)
    return DocumentsListResponse(collection=slug, documents=rows, count=len(rows))
