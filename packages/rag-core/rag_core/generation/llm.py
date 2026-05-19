from __future__ import annotations
import logging

from langchain_openai import ChatOpenAI

from langchain_core.language_models import BaseLanguageModel

from rag_core.config import Settings

logger = logging.getLogger(__name__)

_LLM_CACHE: dict[tuple[str, str, str | None, str | None], BaseLanguageModel] = {}


def build_llm(settings: Settings) -> BaseLanguageModel:
    if settings.llm_provider == "groq":
        key = (
            settings.llm_provider,
            settings.groq_model,
            settings.groq_api_key,
            "https://api.groq.com/openai/v1",
        )
        cached = _LLM_CACHE.get(key)
        if cached is not None:
            logger.info("LLM cache hit provider=groq model=%s", settings.groq_model)
            return cached

        logger.info("LLM cache miss provider=groq model=%s", settings.groq_model)
        llm = ChatOpenAI(
            api_key=settings.groq_api_key,
            base_url="https://api.groq.com/openai/v1",
            model=settings.groq_model,
            temperature=0,
        )
        _LLM_CACHE[key] = llm
        return llm

    if settings.llm_provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is required when LLM_PROVIDER=openai")
        key = (
            settings.llm_provider,
            settings.openai_model,
            settings.openai_api_key,
            None,
        )
        cached = _LLM_CACHE.get(key)
        if cached is not None:
            logger.info("LLM cache hit provider=openai model=%s", settings.openai_model)
            return cached

        logger.info("LLM cache miss provider=openai model=%s", settings.openai_model)
        llm = ChatOpenAI(model=settings.openai_model, api_key=settings.openai_api_key)
        _LLM_CACHE[key] = llm
        return llm

    key = (
        settings.llm_provider,
        settings.ollama_model,
        None,
        settings.ollama_base_url,
    )
    cached = _LLM_CACHE.get(key)
    if cached is not None:
        logger.info("LLM cache hit provider=ollama model=%s", settings.ollama_model)
        return cached

    logger.info("LLM cache miss provider=ollama model=%s", settings.ollama_model)
    from langchain_ollama import OllamaLLM

    llm = OllamaLLM(
        model=settings.ollama_model,
        base_url=settings.ollama_base_url,
    )
    _LLM_CACHE[key] = llm
    return llm
