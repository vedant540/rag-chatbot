from __future__ import annotations

import os
from pathlib import Path

MARKER = ".rag-root"


def find_repo_root(start: Path | None = None) -> Path:
    """Resolve monorepo root via RAG_ROOT, marker file, or packages/rag-core."""
    env_root = os.environ.get("RAG_ROOT")
    if env_root:
        root = Path(env_root).expanduser().resolve()
        if root.is_dir():
            return root

    current = (start or Path.cwd()).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / MARKER).is_file():
            return candidate
        if (candidate / "packages" / "rag-core").is_dir():
            return candidate
    return current


def collection_documents_dir(repo_root: Path, collection: str) -> Path:
    return repo_root / "data" / "documents" / collection.lower()


def legacy_backend_documents_dir(repo_root: Path, collection: str) -> Path | None:
    legacy_names = {
        "electronics": "Electronics",
        "dsa": "DSA",
        "dbms": "DBMS",
    }
    name = legacy_names.get(collection.lower())
    if not name:
        return None
    path = repo_root / "backend" / name
    return path if path.is_dir() else None


def resolve_documents_dir(repo_root: Path, collection: str) -> Path:
    """Prefer data/documents/{collection}; fall back to backend/{Subject}."""
    primary = collection_documents_dir(repo_root, collection)
    if primary.is_dir() and any(primary.glob("*.pdf")):
        return primary
    legacy = legacy_backend_documents_dir(repo_root, collection)
    if legacy is not None and any(legacy.glob("*.pdf")):
        return legacy
    return primary
