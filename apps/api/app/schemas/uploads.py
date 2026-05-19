from __future__ import annotations

from typing import Literal

from app.schemas.common import APIModel
from app.schemas.ingestion import IngestionStatusResponse


UploadFileStatus = Literal["saved", "error"]
UploadStageStatus = Literal["pending", "running", "completed", "failed"]


class UploadedFileResult(APIModel):
    filename: str
    original_name: str
    size_bytes: int
    status: UploadFileStatus
    message: str | None = None


class UploadStage(APIModel):
    id: str
    label: str
    status: UploadStageStatus


class UploadIngestResponse(APIModel):
    collection: str
    files: list[UploadedFileResult]
    stages: list[UploadStage]
    ingestion: IngestionStatusResponse | None = None
