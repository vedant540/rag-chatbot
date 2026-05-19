from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document


@dataclass(frozen=True)
class LoadedPage:
    page_number: int
    text: str
    source_path: str
    filename: str


def load_pdf_pages(pdf_path: Path) -> list[LoadedPage]:
    loader = PyPDFLoader(str(pdf_path))
    docs: list[Document] = loader.load()
    pages: list[LoadedPage] = []
    for doc in docs:
        page_number = int(doc.metadata.get("page", 0)) + 1
        pages.append(
            LoadedPage(
                page_number=page_number,
                text=doc.page_content,
                source_path=str(pdf_path.resolve()),
                filename=pdf_path.name,
            )
        )
    return pages
