"""
Preserved original CLI (unchanged behavior when run from backend/).

For the repo-root legacy entry point (with data/ path fallbacks), use:
  python scripts/legacy_rag_cli.py

Production RAG: python -m rag_core.ingestion.cli
"""
import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_ollama import OllamaLLM

# ---------------------------
# 1. Load PDFs (ONE SUBJECT)
# ---------------------------
all_docs = []

folder_path = "Electronics"   # 🔥 change to DBMS / DSA when needed

for file in os.listdir(folder_path):
    if file.endswith(".pdf"):
        full_path = os.path.join(folder_path, file)
        loader = PyPDFLoader(full_path)
        docs = loader.load()
        all_docs.extend(docs)

print(f"Loaded {len(all_docs)} pages")

# ---------------------------
# 2. Split text
# ---------------------------
splitter = RecursiveCharacterTextSplitter(
    chunk_size=200,
    chunk_overlap=50
)

splits = splitter.split_documents(all_docs)

print(f"Created {len(splits)} chunks")

# ---------------------------
# 3. Embeddings
# ---------------------------
embedding = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

# ---------------------------
# 4. Vector DB
# ---------------------------
db = Chroma.from_documents(splits, embedding)

# ---------------------------
# 5. LLM (Ollama)
# ---------------------------
llm = OllamaLLM(model="llama3")

# ---------------------------
# 6. Chat Loop
# ---------------------------
while True:
    query = input("\nAsk: ")

    # Retrieve more chunks
    results = db.similarity_search(query, k=8)

    # Keyword filter (improves accuracy)
    filtered = [
        r for r in results
        if "nand" in r.page_content.lower() or "gate" in r.page_content.lower()
    ]

    if filtered:
        results = filtered

    # Combine context
    context = "\n\n".join([r.page_content.strip() for r in results])

    # Debug: show retrieved chunks
    print("\n--- Retrieved Context ---")
    for i, r in enumerate(results):
        print(f"\n--- Chunk {i+1} ---\n")
        print(r.page_content[:300])

    # Prompt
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

    # Get answer
    answer = llm.invoke(prompt)

    print("\nAnswer:", answer)