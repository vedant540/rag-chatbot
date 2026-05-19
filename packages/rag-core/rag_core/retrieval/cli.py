from __future__ import annotations

import argparse
import json
import sys

from rag_core.config import get_settings
from rag_core.retrieval.retriever import CollectionRetriever


def main_query(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Test retrieval against persistent Chroma")
    parser.add_argument("--collection", "-c", required=True)
    parser.add_argument("--query", "-q", required=True)
    parser.add_argument("--top-k", type=int, default=None)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    settings = get_settings()
    retriever = CollectionRetriever(settings, args.collection)
    hits = retriever.retrieve(args.query, top_k=args.top_k)

    if args.json:
        payload = [
            {
                "chroma_id": h.chroma_id,
                "score": h.score,
                "filename": h.metadata.filename,
                "page": h.metadata.page_start,
                "snippet": h.content[:300],
            }
            for h in hits
        ]
        print(json.dumps(payload, indent=2))
    else:
        print(f"Collection: {args.collection.lower()}")
        print(f"Query:      {args.query}")
        print(f"Hits:       {len(hits)}\n")
        for index, hit in enumerate(hits, start=1):
            print(f"--- Hit {index} (score {hit.score:.3f}) ---")
            print(f"File:  {hit.metadata.filename}  page {hit.metadata.page_start}")
            print(f"ID:    {hit.chroma_id}")
            print(hit.content[:400])
            print()

    return 0 if hits else 1


if __name__ == "__main__":
    sys.exit(main_query())
