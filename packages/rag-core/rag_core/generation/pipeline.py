from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from rag_core.config import Settings
from rag_core.generation.llm import build_llm
from rag_core.generation.prompts import build_grounded_prompt
from rag_core.models.domain import Citation
from rag_core.retrieval.retriever import get_collection_retriever


@dataclass
class ChatResponse:
    answer: str
    citations: list[Citation]
    model: str
    collection: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "answer": self.answer,
            "citations": [c.to_dict() for c in self.citations],
            "model": self.model,
            "collection": self.collection,
        }


@dataclass
class PreparedChat:
    prompt: str | None
    citations: list[Citation]
    model: str
    collection: str
    fallback_answer: str | None = None


def model_name_for_settings(settings: Settings) -> str:
    if settings.llm_provider == "ollama":
        return settings.ollama_model
    if settings.llm_provider == "groq":
        return settings.groq_model
    return settings.openai_model


def prepare_chat(
    settings: Settings,
    collection: str,
    query: str,
    *,
    top_k: int | None = None,
) -> PreparedChat:
    normalized_collection = collection.lower()
    retriever = get_collection_retriever(settings, normalized_collection)
    hits = retriever.retrieve(query, top_k=top_k)
    model = model_name_for_settings(settings)
    if not hits:
        return PreparedChat(
            prompt=None,
            citations=[],
            model=model,
            collection=normalized_collection,
            fallback_answer="Not found in notes.",
        )

    return PreparedChat(
        prompt=build_grounded_prompt(settings, query, hits),
        citations=[hit.to_citation(i) for i, hit in enumerate(hits, start=1)],
        model=model,
        collection=normalized_collection,
    )


def answer_query(
    settings: Settings,
    collection: str,
    query: str,
    *,
    top_k: int | None = None,
) -> ChatResponse:
    prepared = prepare_chat(settings, collection, query, top_k=top_k)
    if prepared.fallback_answer is not None:
        return ChatResponse(
            answer=prepared.fallback_answer,
            citations=prepared.citations,
            model=prepared.model,
            collection=prepared.collection,
        )

    llm = build_llm(settings)
    answer = llm.invoke(prepared.prompt)
    if hasattr(answer, "content"):
        answer_text = str(answer.content)
    else:
        answer_text = str(answer)
    
    return ChatResponse(
        answer=answer_text,
        citations=prepared.citations,
        model=prepared.model,
        collection=prepared.collection,
    )
