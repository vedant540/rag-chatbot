from __future__ import annotations

from pydantic import Field, field_validator

from rag_core.generation.pipeline import ChatResponse

from app.schemas.common import APIModel


class CitationSchema(APIModel):
    id: str
    document_id: str
    title: str
    page: int
    snippet: str
    score: float
    chroma_id: str


class ChatRequest(APIModel):
    collection_id: str = Field(min_length=1, max_length=64)
    query: str = Field(min_length=1, max_length=8000)
    top_k: int | None = Field(default=None, ge=1, le=50)
    stream: bool = Field(
        default=False,
        description="When true, returns Server-Sent Events with token, final, and done events.",
    )

    @field_validator("collection_id")
    @classmethod
    def normalize_collection(cls, value: str) -> str:
        return value.strip().lower()


class ChatResponseSchema(APIModel):
    answer: str
    citations: list[CitationSchema]
    model: str
    collection: str
    grounded: bool = True

    @classmethod
    def from_domain(cls, response: ChatResponse) -> ChatResponseSchema:
        return cls(
            answer=response.answer,
            citations=[
                CitationSchema(
                    id=cite.id,
                    document_id=cite.document_id,
                    title=cite.title,
                    page=cite.page,
                    snippet=cite.snippet,
                    score=cite.score,
                    chroma_id=cite.chroma_id,
                )
                for cite in response.citations
            ],
            model=response.model,
            collection=response.collection,
            grounded=True,
        )
