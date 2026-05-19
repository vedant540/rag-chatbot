from __future__ import annotations

import re
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from rag_core.config import Settings

from app.core.dependencies import get_ingestion_service, get_settings
from app.schemas.uploads import UploadedFileResult, UploadIngestResponse, UploadStage
from app.services.ingestion import IngestionService

router = APIRouter(prefix="/uploads", tags=["uploads"])

MAX_PDF_BYTES = 100 * 1024 * 1024
CHUNK_SIZE = 1024 * 1024
COLLECTION_PATTERN = re.compile(r"^[a-z0-9_-]{1,64}$")


def _safe_collection(value: str) -> str:
    slug = value.strip().lower().replace(" ", "_")
    slug = re.sub(r"[^a-z0-9_-]", "_", slug)
    slug = re.sub(r"_+", "_", slug).strip("_-")
    if not slug or not COLLECTION_PATTERN.fullmatch(slug):
        raise HTTPException(status_code=400, detail="Invalid collection id")
    return slug


def _safe_filename(value: str) -> str:
    name = Path(value).name.strip()
    stem = Path(name).stem
    stem = re.sub(r"[^A-Za-z0-9_. -]", "_", stem).strip(" ._-")
    if not stem:
        stem = "document"
    return f"{stem[:120]}.pdf"


def _stages(final: str = "completed") -> list[UploadStage]:
    ids = [
        ("uploading", "Uploading"),
        ("parsing", "Parsing PDF"),
        ("chunking", "Chunking"),
        ("embedding", "Embedding"),
        ("indexing", "Indexing"),
        ("completed", "Completed"),
    ]
    failed = final == "failed"
    return [
        UploadStage(
            id=stage_id,
            label=label,
            status="failed" if failed and stage_id == "completed" else "completed",
        )
        for stage_id, label in ids
    ]


async def _save_pdf(
    upload: UploadFile,
    *,
    destination: Path,
    force: bool,
) -> UploadedFileResult:
    original_name = upload.filename or "document.pdf"
    safe_name = _safe_filename(original_name)
    target = destination / safe_name

    if upload.content_type not in {None, "", "application/pdf", "application/octet-stream"}:
        return UploadedFileResult(
            filename=safe_name,
            original_name=original_name,
            size_bytes=0,
            status="error",
            message="Only PDF files are supported",
        )

    if target.exists() and not force:
        return UploadedFileResult(
            filename=safe_name,
            original_name=original_name,
            size_bytes=target.stat().st_size,
            status="error",
            message="File already exists; enable force re-index to overwrite",
        )

    size = 0
    first_chunk = await upload.read(CHUNK_SIZE)
    if not first_chunk:
        return UploadedFileResult(
            filename=safe_name,
            original_name=original_name,
            size_bytes=0,
            status="error",
            message="PDF file is empty",
        )
    if not first_chunk.startswith(b"%PDF-"):
        return UploadedFileResult(
            filename=safe_name,
            original_name=original_name,
            size_bytes=len(first_chunk),
            status="error",
            message="Invalid PDF signature",
        )

    destination.mkdir(parents=True, exist_ok=True)
    with target.open("wb") as handle:
        handle.write(first_chunk)
        size += len(first_chunk)
        while True:
            chunk = await upload.read(CHUNK_SIZE)
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_PDF_BYTES:
                handle.close()
                target.unlink(missing_ok=True)
                return UploadedFileResult(
                    filename=safe_name,
                    original_name=original_name,
                    size_bytes=size,
                    status="error",
                    message=f"PDF exceeds {MAX_PDF_BYTES // (1024 * 1024)} MB limit",
                )
            handle.write(chunk)

    return UploadedFileResult(
        filename=safe_name,
        original_name=original_name,
        size_bytes=size,
        status="saved",
    )


@router.post("/pdfs", response_model=UploadIngestResponse)
async def upload_pdfs(
    collection: str = Form(...),
    force: bool = Form(False),
    files: list[UploadFile] = File(...),
    settings: Settings = Depends(get_settings),
    ingestion: IngestionService = Depends(get_ingestion_service),
) -> UploadIngestResponse:
    if not files:
        raise HTTPException(status_code=400, detail="No PDF files provided")

    slug = _safe_collection(collection)
    destination = settings.collection_dir(slug)

    results: list[UploadedFileResult] = []
    for upload in files:
        try:
            results.append(await _save_pdf(upload, destination=destination, force=force))
        finally:
            await upload.close()

    saved = [item for item in results if item.status == "saved"]
    if not saved:
        return UploadIngestResponse(
            collection=slug,
            files=results,
            stages=_stages("failed"),
            ingestion=None,
        )

    ingest_result = await ingestion.ingest_collection(settings, slug, force=force)
    return UploadIngestResponse(
        collection=slug,
        files=results,
        stages=_stages("completed" if ingest_result.status != "failed" else "failed"),
        ingestion=ingest_result,
    )
