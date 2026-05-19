from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import AsyncIterator

from rag_core.config import Settings
from rag_core.generation.llm import build_llm
from rag_core.generation.pipeline import ChatResponse, answer_query, prepare_chat

from app.core.exceptions import UpstreamServiceError
from app.schemas.chat import ChatResponseSchema

logger = logging.getLogger(__name__)


class ChatService:
    async def chat(
        self,
        settings: Settings,
        collection_id: str,
        query: str,
        *,
        top_k: int | None = None,
        stream: bool = False,
    ) -> ChatResponseSchema:
        slug = collection_id.lower()
        logger.info("Chat request collection=%s top_k=%s", slug, top_k)

        try:
            response: ChatResponse = await asyncio.to_thread(
                answer_query,
                settings,
                slug,
                query,
                top_k=top_k,
            )
        except ValueError as exc:
            raise UpstreamServiceError(str(exc)) from exc
        except ConnectionError as exc:
            raise UpstreamServiceError(
                "LLM service unavailable. Is Ollama running?",
                details={"hint": "ollama run llama3"},
            ) from exc
        except OSError as exc:
            raise UpstreamServiceError(str(exc)) from exc

        return ChatResponseSchema.from_domain(response)

    @staticmethod
    def _sse(event: str, payload: dict[str, object]) -> str:
        return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"

    @staticmethod
    def _chunk_text(chunk: object) -> str:
        content = getattr(chunk, "content", chunk)
        if isinstance(content, list):
            parts: list[str] = []
            for item in content:
                if isinstance(item, dict):
                    text = item.get("text")
                    if text is not None:
                        parts.append(str(text))
                elif item is not None:
                    parts.append(str(item))
            return "".join(parts)
        if content is None:
            return ""
        return str(content)

    async def stream_chat(
        self,
        settings: Settings,
        collection_id: str,
        query: str,
        *,
        top_k: int | None = None,
    ) -> AsyncIterator[str]:
        slug = collection_id.lower()
        logger.info("Streaming chat request collection=%s top_k=%s", slug, top_k)

        try:
            prepared = await asyncio.to_thread(
                prepare_chat,
                settings,
                slug,
                query,
                top_k=top_k,
            )

            answer_parts: list[str] = []
            yield self._sse(
                "start",
                {
                    "model": prepared.model,
                    "collection": prepared.collection,
                },
            )

            if prepared.fallback_answer is not None:
                answer_parts.append(prepared.fallback_answer)
                yield self._sse("token", {"token": prepared.fallback_answer})
            else:
                llm = build_llm(settings)
                async for chunk in llm.astream(prepared.prompt):
                    token = self._chunk_text(chunk)
                    if not token:
                        continue
                    answer_parts.append(token)
                    yield self._sse("token", {"token": token})

            answer = "".join(answer_parts)
            yield self._sse(
                "final",
                {
                    "answer": answer,
                    "citations": [citation.to_dict() for citation in prepared.citations],
                    "model": prepared.model,
                    "collection": prepared.collection,
                    "grounded": True,
                },
            )
            yield self._sse("done", {})
        except asyncio.CancelledError:
            logger.info("Streaming chat cancelled collection=%s", slug)
            raise
        except ValueError as exc:
            logger.exception("Streaming chat validation error collection=%s", slug)
            yield self._sse("error", {"message": str(exc)})
        except ConnectionError:
            logger.exception("Streaming chat LLM connection error collection=%s", slug)
            yield self._sse(
                "error",
                {
                    "message": "LLM service unavailable. Is Ollama running?",
                },
            )
        except OSError as exc:
            logger.exception("Streaming chat OS error collection=%s", slug)
            yield self._sse("error", {"message": str(exc)})
        except Exception:
            logger.exception("Unexpected streaming chat error collection=%s", slug)
            yield self._sse("error", {"message": "Chat stream failed"})
