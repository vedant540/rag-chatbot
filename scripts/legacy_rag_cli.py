"""
Legacy single-subject CLI RAG (preserved from backend/rag.py).

Run from repo root:
  python scripts/legacy_rag_cli.py

Uses in-memory Chroma (re-indexes each run) and the original NAND/gate keyword filter.
Production pipeline: python -m rag_core.ingestion.cli / rag_core.retrieval.cli
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

os.chdir(REPO_ROOT / "backend")

from langchain_community.document_loaders import PyPDFLoader
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_ollama import OllamaLLM
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Subject folder: prefer data/documents, fall back to backend/* layout
SUBJECT = os.environ.get("LEGACY_SUBJECT", "electronics").lower()
LEGACY_BACKEND_NAMES = {
    "electronics": "Electronics",
    "dsa": "DSA",
    "dbms": "DBMS",
}


def resolve_pdf_folder() -> Path:
    data_path = REPO_ROOT / "data" / "documents" / SUBJECT
    if data_path.is_dir() and any(data_path.glob("*.pdf")):
        return data_path
    backend_name = LEGACY_BACKEND_NAMES.get(SUBJECT, SUBJECT)
    backend_path = REPO_ROOT / "backend" / backend_name
    if backend_path.is_dir():
        return backend_path
    return data_path


folder_path = resolve_pdf_folder()
print(f"Using PDF folder: {folder_path}")

all_docs = []
for file in os.listdir(folder_path):
    if file.lower().endswith(".pdf"):
        full_path = folder_path / file
        loader = PyPDFLoader(str(full_path))
        docs = loader.load()
        all_docs.extend(docs)

print(f"Loaded {len(all_docs)} pages")

splitter = RecursiveCharacterTextSplitter(chunk_size=200, chunk_overlap=50)
splits = splitter.split_documents(all_docs)
print(f"Created {len(splits)} chunks")

embedding = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
db = Chroma.from_documents(splits, embedding)
llm = OllamaLLM(model="llama3")

while True:
    query = input("\nAsk: ")

    results = db.similarity_search(query, k=8)

    filtered = [
        r
        for r in results
        if "nand" in r.page_content.lower() or "gate" in r.page_content.lower()
    ]
    if filtered:
        results = filtered

    context = "\n\n".join([r.page_content.strip() for r in results])

    print("\n--- Retrieved Context ---")
    for i, r in enumerate(results):
        print(f"\n--- Chunk {i + 1} ---\n")
        print(r.page_content[:300])

    prompt = f"""
You are a strict assistant.

Answer ONLY using the provided context.
Do NOT add extra knowledge.
Do NOT guess.

If the answer is not clearly in the context, reply EXACTLY:
Not found in notes.

Context:
{context}

Question: {query}
"""

    answer = llm.invoke(prompt)
    print("\nAnswer:", answer)
