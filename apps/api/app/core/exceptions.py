from __future__ import annotations

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel


class ErrorResponse(BaseModel):
    code: str
    message: str
    details: dict[str, Any] | None = None


class AppError(Exception):
    def __init__(
        self,
        message: str,
        *,
        code: str = "app_error",
        status_code: int = 500,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details


class CollectionNotFoundError(AppError):
    def __init__(self, collection_id: str) -> None:
        super().__init__(
            f"Collection not found: {collection_id}",
            code="collection_not_found",
            status_code=404,
            details={"collection_id": collection_id},
        )


class IngestionFailedError(AppError):
    def __init__(self, collection_id: str, errors: list[str]) -> None:
        super().__init__(
            "Ingestion completed with errors",
            code="ingestion_failed",
            status_code=422,
            details={"collection_id": collection_id, "errors": errors},
        )


class StreamingNotSupportedError(AppError):
    def __init__(self) -> None:
        super().__init__(
            "Streaming responses are not implemented yet",
            code="streaming_not_supported",
            status_code=501,
        )


class UpstreamServiceError(AppError):
    def __init__(self, message: str, *, details: dict[str, Any] | None = None) -> None:
        super().__init__(
            message,
            code="upstream_error",
            status_code=503,
            details=details,
        )


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        body = ErrorResponse(
            code=exc.code,
            message=exc.message,
            details=exc.details,
        )
        return JSONResponse(status_code=exc.status_code, content=body.model_dump())

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        body = ErrorResponse(
            code="validation_error",
            message="Request validation failed",
            details={"errors": exc.errors()},
        )
        return JSONResponse(status_code=422, content=body.model_dump())

    @app.exception_handler(Exception)
    async def handle_unexpected_error(_request: Request, exc: Exception) -> JSONResponse:
        body = ErrorResponse(
            code="internal_error",
            message="An unexpected error occurred",
            details={"type": type(exc).__name__},
        )
        return JSONResponse(status_code=500, content=body.model_dump())
