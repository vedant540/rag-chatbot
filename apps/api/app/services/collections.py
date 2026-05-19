from __future__ import annotations

from pathlib import Path

from rag_core.config import Settings
from rag_core.metadata.store import MetadataStore
from rag_core.paths import resolve_documents_dir

from app.core.exceptions import CollectionNotFoundError
from app.schemas.collections import CollectionSummary


class CollectionsService:
    def list_collections(self, settings: Settings, metadata: MetadataStore) -> list[CollectionSummary]:
        known: dict[str, CollectionSummary] = {}

        docs_root = settings.documents_root
        if docs_root.is_dir():
            for entry in sorted(docs_root.iterdir()):
                if entry.is_dir() and not entry.name.startswith("."):
                    slug = entry.name.lower()
                    known[slug] = CollectionSummary(
                        id=slug,
                        display_name=slug.replace("_", " ").title(),
                        documents_dir=str(entry.resolve()),
                        source="filesystem",
                    )

        for row in metadata.list_collections():
            slug = str(row["slug"]).lower()
            docs_dir = resolve_documents_dir(settings.repo_root, slug)
            known[slug] = CollectionSummary(
                id=slug,
                display_name=str(row.get("display_name") or slug),
                documents_dir=str(docs_dir.resolve()),
                source="registry",
                created_at=row.get("created_at"),
            )

        return sorted(known.values(), key=lambda item: item.id)

    def ensure_collection_exists(
        self,
        settings: Settings,
        metadata: MetadataStore,
        collection_id: str,
    ) -> str:
        slug = collection_id.lower()
        docs_dir = resolve_documents_dir(settings.repo_root, slug)
        in_registry = any(row["slug"] == slug for row in metadata.list_collections())
        has_pdfs = docs_dir.is_dir() and (
            any(docs_dir.glob("*.pdf")) or any(docs_dir.glob("*.PDF"))
        )
        if in_registry or has_pdfs:
            return slug
        raise CollectionNotFoundError(slug)

    def collection_documents_path(self, settings: Settings, collection_id: str) -> Path:
        return resolve_documents_dir(settings.repo_root, collection_id.lower())
