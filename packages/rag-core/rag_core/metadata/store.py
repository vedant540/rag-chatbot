from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Any

from rag_core.models.domain import DocumentRecord, utc_now_iso

_SCHEMA = """
CREATE TABLE IF NOT EXISTS collections (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    collection_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    source_path TEXT NOT NULL,
    content_hash TEXT NOT NULL,
    page_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    embedding_model TEXT NOT NULL,
    indexed_at TEXT,
    chunk_count INTEGER NOT NULL DEFAULT 0,
    UNIQUE(collection_id, filename, content_hash),
    FOREIGN KEY (collection_id) REFERENCES collections(id)
);

CREATE TABLE IF NOT EXISTS chunks (
    id TEXT PRIMARY KEY,
    document_id TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    page_start INTEGER NOT NULL,
    page_end INTEGER NOT NULL,
    chroma_id TEXT NOT NULL UNIQUE,
    content_hash TEXT NOT NULL,
    FOREIGN KEY (document_id) REFERENCES documents(id)
);
"""


class MetadataStore:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(_SCHEMA)

    def ensure_collection(self, slug: str, display_name: str | None = None) -> str:
        collection_id = slug.lower()
        name = display_name or slug.replace("_", " ").title()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT OR IGNORE INTO collections (id, slug, display_name, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (collection_id, slug.lower(), name, utc_now_iso()),
            )
        return collection_id

    def get_document_by_path(self, collection: str, source_path: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT * FROM documents
                WHERE collection_id = ? AND source_path = ?
                ORDER BY indexed_at DESC
                LIMIT 1
                """,
                (collection.lower(), source_path),
            ).fetchone()
        return dict(row) if row else None

    def upsert_document(self, record: DocumentRecord, chunk_count: int) -> None:
        self.ensure_collection(record.collection)
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO documents (
                    id, collection_id, filename, source_path, content_hash,
                    page_count, status, embedding_model, indexed_at, chunk_count
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    content_hash = excluded.content_hash,
                    page_count = excluded.page_count,
                    status = excluded.status,
                    embedding_model = excluded.embedding_model,
                    indexed_at = excluded.indexed_at,
                    chunk_count = excluded.chunk_count
                """,
                (
                    record.document_id,
                    record.collection.lower(),
                    record.filename,
                    record.source_path,
                    record.content_hash,
                    record.page_count,
                    record.status,
                    record.embedding_model,
                    record.indexed_at,
                    chunk_count,
                ),
            )

    def replace_chunks(
        self,
        document_id: str,
        rows: list[tuple[str, int, int, int, str, str]],
    ) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM chunks WHERE document_id = ?", (document_id,))
            conn.executemany(
                """
                INSERT INTO chunks (
                    id, document_id, chunk_index, page_start, page_end,
                    chroma_id, content_hash
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                rows,
            )

    def list_collections(self) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, slug, display_name, created_at FROM collections ORDER BY slug",
            ).fetchall()
        return [dict(r) for r in rows]

    def list_documents(self, collection: str) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM documents WHERE collection_id = ? ORDER BY filename",
                (collection.lower(),),
            ).fetchall()
        return [dict(r) for r in rows]
