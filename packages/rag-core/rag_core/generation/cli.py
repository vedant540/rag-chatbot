from __future__ import annotations

import argparse
import json
import sys

from rag_core.config import get_settings
from rag_core.generation.pipeline import answer_query


def main_chat(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Grounded chat via Ollama (default llama3)")
    parser.add_argument("--collection", "-c", required=True)
    parser.add_argument("--query", "-q", required=True)
    parser.add_argument("--top-k", type=int, default=None)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    settings = get_settings()
    response = answer_query(
        settings,
        args.collection,
        args.query,
        top_k=args.top_k,
    )

    if args.json:
        print(json.dumps(response.to_dict(), indent=2))
    else:
        print(f"Model: {response.model}")
        print(f"\nAnswer:\n{response.answer}\n")
        print("Citations:")
        for cite in response.citations:
            print(
                f"  [{cite.id}] {cite.title} p.{cite.page} "
                f"(score {cite.score:.3f})"
            )

    return 0


if __name__ == "__main__":
    sys.exit(main_chat())
