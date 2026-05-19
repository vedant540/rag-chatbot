# RAG Chatbot (Monorepo)

Local, citation-aware RAG over your PDF notes. **M0/M1** provide persistent ChromaDB ingestion and modular `rag-core`. FastAPI and Next.js come in later milestones.

## Project layout

```
rag-chatbot/
├── packages/rag-core/     # Ingestion, Chroma, retrieval, Ollama generation
├── data/documents/        # PDF inputs per subject (electronics, dsa, dbms)
├── storage/chroma/        # Persistent vectors (gitignored)
├── storage/rag.db         # SQLite document registry (gitignored)
├── scripts/               # Legacy CLI + smoke tests
├── backend/               # Original files preserved (rag.py, test.py)
├── apps/api/              # FastAPI (M3+) — not built yet
└── apps/web/              # Next.js (M4+) — not built yet
```

## Setup (Windows)

### 1. Open this folder in Cursor

`C:\Users\Admin\rag-chatbot`

### 2. Virtual environment

```powershell
cd C:\Users\Admin\rag-chatbot
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
pip install -e packages/rag-core
```

### 3. Environment

```powershell
copy .env.example .env
```

Optional: copy secrets from `backend\.env` into root `.env` (do not commit `.env`).

Defaults:

- Embeddings: `sentence-transformers/all-MiniLM-L6-v2`
- LLM: Ollama `llama3` at `http://127.0.0.1:11434`

### 4. Ollama

```powershell
ollama run llama3
```

Smoke test:

```powershell
python scripts\smoke_ollama.py
```

### 5. Add PDFs

Preferred:

```
data\documents\electronics\*.pdf
data\documents\dsa\*.pdf
data\documents\dbms\*.pdf
```

Legacy folders still work for `scripts\legacy_rag_cli.py`:

```
backend\Electronics\*.pdf
backend\DSA\*.pdf
backend\DBMS\*.pdf
```

## Ingestion (persistent index)

From repo root with venv active:

```powershell
python -m rag_core.ingestion.cli --collection electronics
```

Re-index after PDF changes:

```powershell
python -m rag_core.ingestion.cli --collection electronics --force
```

JSON summary:

```powershell
python -m rag_core.ingestion.cli -c electronics --json
```

Idempotency: unchanged file hashes are skipped unless `--force`.

## Test retrieval

```powershell
python -m rag_core.retrieval.cli -c electronics -q "What is a flip flop?"
```

JSON output:

```powershell
python -m rag_core.retrieval.cli -c electronics -q "NAND gate" --json
```

Production retrieval has **no** NAND/gate keyword filter (that remains only in `scripts/legacy_rag_cli.py`).

## Grounded chat (M1 CLI, not HTTP yet)

```powershell
python -m rag_core.generation.cli -c electronics -q "Explain De Morgan's theorem"
```

## Verify persistence

1. Ingest once and note chunk count.
2. Exit Python — do **not** use in-memory `Chroma.from_documents`.
3. Run retrieval again (new shell is fine):

   ```powershell
   python -m rag_core.retrieval.cli -c electronics -q "your question"
   ```

4. Confirm `storage\chroma\` contains Chroma files and grows after ingest.
5. Re-run ingest without `--force` — documents with the same hash should show as **Skipped**.
6. Optional: inspect SQLite:

   ```powershell
   sqlite3 storage\rag.db "SELECT filename, status, chunk_count FROM documents;"
   ```

## Legacy CLI (unchanged behavior)

```powershell
python scripts\legacy_rag_cli.py
```

Or original location:

```powershell
cd backend
python rag.py
```

Set subject for legacy script:

```powershell
$env:LEGACY_SUBJECT = "dsa"
python scripts\legacy_rag_cli.py
```

## Milestones

| Milestone | Status |
|-----------|--------|
| M0 Monorepo + env + legacy preservation | Done |
| M1 rag-core ingest + persistent Chroma | Done |
| M2 Citation payload tests / polish | Next |
| M3 FastAPI | Planned |
| M4 Next.js | Planned |

## Security

- Never commit `.env` or API keys.
- Rotate any key that was stored in `backend/.env` if the repo was shared.

## Author

Vedant Waychal
