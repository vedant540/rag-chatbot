from __future__ import annotations

from rag_core.config import Settings
from rag_core.models.domain import RetrievalHit


def build_context_blocks(hits: list[RetrievalHit]) -> tuple[str, dict[int, str]]:
    """Numbered context blocks for citation-aware prompting."""
    lines: list[str] = []
    label_to_chroma: dict[int, str] = {}
    for index, hit in enumerate(hits, start=1):
        label_to_chroma[index] = hit.chroma_id
        header = (
            f"[{index}] {hit.metadata.filename} "
            f"(page {hit.metadata.page_start}, score {hit.score:.3f})"
        )
        lines.append(f"{header}\n{hit.content.strip()}")
    return "\n\n".join(lines), label_to_chroma


def build_grounded_prompt(
    settings: Settings,
    query: str,
    hits: list[RetrievalHit],
) -> str:
    context, _ = build_context_blocks(hits)
    if settings.grounding_mode == "strict":
        policy = (
            "Answer ONLY using the provided context.\n"
            "Do NOT add extra knowledge.\n"
            "Do NOT guess.\n"
            "If the answer is not clearly in the context, reply EXACTLY:\n"
            "Not found in notes."
        )
    else:
        policy = (
            "Prefer the provided context. If the context is insufficient, "
            "say what is missing clearly."
        )

    return f"""You are a helpful study assistant.

{policy}

Format the final answer for readability:
- Start with a direct answer in 1-2 sentences.
- Use short paragraphs or bullets when explaining multiple points.
- Keep wording polished and student-friendly.
- Do not mention context block numbers unless they are necessary.

Context:
{context}

Question: {query}
"""
