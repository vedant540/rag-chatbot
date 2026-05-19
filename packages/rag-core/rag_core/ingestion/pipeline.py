from __future__ import annotations

import hashlib
import uuid
from pathlib import Path

from rag_core.chunking.splitter import TextChunk, chunk_pages
from rag_core.config import Settings, get_settings
from rag_core.embeddings.providers import build_embeddings
from rag_core.loaders.pdf_loader import load_pdf_pages
from rag_core.metadata.store import MetadataStore
from rag_core.models.domain import ChunkMetadata, DocumentRecord, IngestionResult, utc_now_iso
from rag_core.paths import resolve_documents_dir
from rag_core.vectorstore.chroma_store import ChromaStore


def file_content_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


class IngestionPipeline:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.settings.ensure_storage_dirs()
        self.metadata = MetadataStore(self.settings.metadata_db_path)

    def ingest_collection(self, collection: str, *, force: bool = False) -> IngestionResult:
        collection = collection.lower()
        result = IngestionResult(collection=collection)
        docs_dir = resolve_documents_dir(self.settings.repo_root, collection)

        if not docs_dir.is_dir():
            result.errors.append(f"Documents directory not found: {docs_dir}")
            return result

        pdf_files = sorted(docs_dir.glob("*.pdf")) + sorted(docs_dir.glob("*.PDF"))
        if not pdf_files:
            result.errors.append(f"No PDF files in {docs_dir}")
            return result

        embedding = build_embeddings(self.settings)
        store = ChromaStore(self.settings, collection, embedding)
        self.metadata.ensure_collection(collection)

        for pdf_path in pdf_files:
            try:
                indexed = self._ingest_single_pdf(
                    collection=collection,
                    pdf_path=pdf_path,
                    store=store,
                    force=force,
                )
                if indexed == 0:
                    result.documents_skipped += 1
                else:
                    result.documents_processed += 1
                    result.chunks_indexed += indexed
            except Exception as exc:
                result.errors.append(f"{pdf_path.name}: {exc}")

        return result

    def _ingest_single_pdf(
        self,
        *,
        collection: str,
        pdf_path: Path,
        store: ChromaStore,
        force: bool,
    ) -> int:
        source_path = str(pdf_path.resolve())
        content_hash = file_content_hash(pdf_path)
        existing = self.metadata.get_document_by_path(collection, source_path)

        if (
            not force
            and existing
            and existing.get("content_hash") == content_hash
            and existing.get("status") == "indexed"
        ):
            return 0

        pages = load_pdf_pages(pdf_path)
        if not pages:
            raise ValueError("PDF has no readable pages")
        if not any(page.text.strip() for page in pages):
            raise ValueError(
                "PDF has no extractable text; it may be scanned or image-only and requires OCR"
            )

        document_id = existing["id"] if existing else str(uuid.uuid4())
        if existing and existing.get("content_hash") != content_hash:
            store.delete_document_chunks(document_id)

        text_chunks: list[TextChunk] = chunk_pages(
            pages,
            chunk_size=self.settings.chunk_size,
            chunk_overlap=self.settings.chunk_overlap,
        )
        if not text_chunks:
            raise ValueError("PDF parsing produced no chunks")

        indexed_at = utc_now_iso()
        chunk_metas: list[ChunkMetadata] = []
        texts: list[str] = []
        sqlite_rows: list[tuple[str, int, int, int, str, str]] = []

        for chunk in text_chunks:
            meta = ChunkMetadata(
                document_id=document_id,
                chunk_index=chunk.chunk_index,
                collection=collection,
                filename=chunk.filename,
                source_path=chunk.source_path,
                page_start=chunk.page_start,
                page_end=chunk.page_end,
                content_hash=chunk.content_hash,
                embedding_model=self.settings.embedding_model,
                indexed_at=indexed_at,
            )
            chunk_metas.append(meta)
            texts.append(chunk.text)
            sqlite_rows.append(
                (
                    meta.chroma_id,
                    document_id,
                    chunk.chunk_index,
                    chunk.page_start,
                    chunk.page_end,
                    meta.chroma_id,
                    chunk.content_hash,
                )
            )

        store.delete_document_chunks(document_id)
        store.upsert_chunks(texts, chunk_metas)

        record = DocumentRecord(
            document_id=document_id,
            collection=collection,
            filename=pdf_path.name,
            source_path=source_path,
            content_hash=content_hash,
            page_count=len(pages),
            status="indexed",
            embedding_model=self.settings.embedding_model,
            indexed_at=indexed_at,
        )
        self.metadata.upsert_document(record, chunk_count=len(text_chunks))
        self.metadata.replace_chunks(document_id, sqlite_rows)
        return len(text_chunks)


def ingest_collection(collection: str, *, force: bool = False) -> IngestionResult:
    pipeline = IngestionPipeline()
    return pipeline.ingest_collection(collection, force=force)
