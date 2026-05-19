from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import ApiSettings, get_api_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    api_settings = get_api_settings()
    configure_logging(api_settings.log_level)
    from rag_core.config import get_settings

    rag = get_settings()
    rag.ensure_storage_dirs()
    logger.info("RAG API started | root=%s | chroma=%s", rag.repo_root, rag.chroma_path)
    yield
    logger.info("RAG API shutdown")


def create_app(api_settings: ApiSettings | None = None) -> FastAPI:
    settings = api_settings or get_api_settings()

    app = FastAPI(
        title=settings.api_title,
        version=settings.api_version,
        description=settings.api_description,
        lifespan=lifespan,
    )

    if settings.cors_origins:
        app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
        

    register_exception_handlers(app)
    app.include_router(api_router, prefix=settings.api_prefix)

    return app


app = create_app()
