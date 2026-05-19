from __future__ import annotations

import hashlib
from dataclasses import dataclass

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from rag_core.loaders.pdf_loader import LoadedPage


@dataclass(frozen=True)
class TextChunk:
    text: str
    page_start: int
    page_end: int
    chunk_index: int
    source_path: str
    filename: str

    @property
    def content_hash(self) -> str:
        digest = hashlib.sha256(self.text.encode("utf-8")).hexdigest()
        return digest[:16]


def chunk_pages(
    pages: list[LoadedPage],
    *,
    chunk_size: int,
    chunk_overlap: int,
) -> list[TextChunk]:
    if not pages:
        return []

    lc_docs = [
        Document(
            page_content=page.text,
            metadata={
                "page": page.page_number,
                "source": page.source_path,
                "filename": page.filename,
            },
        )
        for page in pages
    ]

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
    )
    splits = splitter.split_documents(lc_docs)

    chunks: list[TextChunk] = []
    for index, split in enumerate(splits):
        page = int(split.metadata.get("page", pages[0].page_number))
        chunks.append(
            TextChunk(
                text=split.page_content,
                page_start=page,
                page_end=page,
                chunk_index=index,
                source_path=str(split.metadata.get("source", pages[0].source_path)),
                filename=str(split.metadata.get("filename", pages[0].filename)),
            )
        )
    return chunks
