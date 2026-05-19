from __future__ import annotations

from fastapi import APIRouter

from app.api.v1 import chat, collections, health, uploads

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(collections.router)
api_router.include_router(chat.router)
api_router.include_router(uploads.router)
