from __future__ import annotations

import argparse
import json
import sys

from rag_core.config import get_settings
from rag_core.ingestion.pipeline import ingest_collection
from rag_core.paths import resolve_documents_dir


def main_ingest(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Ingest PDFs into persistent ChromaDB")
    parser.add_argument(
        "--collection",
        "-c",
        required=True,
        help="Collection slug: electronics, dsa, dbms",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Re-index even when file hash unchanged",
    )
    parser.add_argument("--json", action="store_true", help="Print machine-readable summary")
    args = parser.parse_args(argv)

    settings = get_settings()
    docs_dir = resolve_documents_dir(settings.repo_root, args.collection)
    print(f"Repo root:    {settings.repo_root}")
    print(f"Documents:    {docs_dir}")
    print(f"Chroma path:  {settings.chroma_path}")
    print(f"Metadata DB:  {settings.metadata_db_path}")
    print(f"Collection:   {args.collection.lower()}")
    print()

    result = ingest_collection(args.collection, force=args.force)

    if args.json:
        print(
            json.dumps(
                {
                    "collection": result.collection,
                    "documents_processed": result.documents_processed,
                    "documents_skipped": result.documents_skipped,
                    "chunks_indexed": result.chunks_indexed,
                    "errors": result.errors,
                },
                indent=2,
            )
        )
    else:
        print(f"Processed: {result.documents_processed}")
        print(f"Skipped:   {result.documents_skipped}")
        print(f"Chunks:    {result.chunks_indexed}")
        if result.errors:
            print("Errors:")
            for err in result.errors:
                print(f"  - {err}")

    return 1 if result.errors and result.chunks_indexed == 0 else 0


if __name__ == "__main__":
    sys.exit(main_ingest())
