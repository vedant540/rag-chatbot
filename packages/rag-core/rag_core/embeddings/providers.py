from __future__ import annotations

import logging

from langchain_core.embeddings import Embeddings

from rag_core.config import Settings

logger = logging.getLogger(__name__)

_EMBEDDING_CACHE: dict[tuple[str, str, str | None], Embeddings] = {}


def build_embeddings(settings: Settings) -> Embeddings:
    if settings.embedding_provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is required when EMBEDDING_PROVIDER=openai")
        key = (
            settings.embedding_provider,
            settings.openai_embedding_model,
            settings.openai_api_key,
        )
        cached = _EMBEDDING_CACHE.get(key)
        if cached is not None:
            logger.info("Embedding cache hit provider=openai model=%s", settings.openai_embedding_model)
            return cached

        logger.info("Embedding cache miss provider=openai model=%s", settings.openai_embedding_model)
        from langchain_openai import OpenAIEmbeddings

        embedding = OpenAIEmbeddings(
            model=settings.openai_embedding_model,
            api_key=settings.openai_api_key,
        )
        _EMBEDDING_CACHE[key] = embedding
        return embedding

    key = (settings.embedding_provider, settings.embedding_model, None)
    cached = _EMBEDDING_CACHE.get(key)
    if cached is not None:
        logger.info("Embedding cache hit provider=local model=%s", settings.embedding_model)
        return cached

    logger.info("Embedding cache miss provider=local model=%s", settings.embedding_model)
    from langchain_community.embeddings import HuggingFaceEmbeddings

    embedding = HuggingFaceEmbeddings(model_name=settings.embedding_model)
    _EMBEDDING_CACHE[key] = embedding
    return embedding
