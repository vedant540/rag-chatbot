# RAG Chatbot API (M3)

FastAPI layer over `rag-core`. No duplicated ingestion, retrieval, or generation logic.

## Prerequisites

From the monorepo root (`C:\Users\Admin\rag-chatbot`):

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
pip install -e packages/rag-core
pip install -e apps/api
```

Copy environment if needed:

```powershell
copy .env.example .env
```

Start Ollama (default LLM):

```powershell
ollama run llama3
```

Ingest at least one collection before chat:

```powershell
python -m rag_core.ingestion.cli --collection electronics
```

## Start the server

From repo root (recommended):

```powershell
cd C:\Users\Admin\rag-chatbot
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --app-dir apps\api --host 127.0.0.1 --port 8000 --reload
```

Or from `apps\api`:

```powershell
cd C:\Users\Admin\rag-chatbot\apps\api
..\..\venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Open interactive docs: http://127.0.0.1:8000/docs

Optional env:

| Variable | Default |
|----------|---------|
| `API_HOST` | `127.0.0.1` |
| `API_PORT` | `8000` |
| `API_LOG_LEVEL` | `INFO` |
| `OLLAMA_MODEL` | `llama3` |

RAG paths and providers use the same `.env` keys as `rag-core` (`RAG_ROOT`, `LLM_PROVIDER`, etc.).

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Service and model configuration |
| GET | `/collections` | List known collections |
| POST | `/collections/{collection_id}/ingest?force=false` | Run ingestion pipeline |
| GET | `/collections/{collection_id}/documents` | SQLite document registry |
| POST | `/chat` | Grounded answer with citations (JSON or SSE when `stream=true`) |
| POST | `/uploads/pdfs` | Upload one or more PDFs, save to a collection, then ingest |

## curl examples (PowerShell)

Health:

```powershell
curl.exe http://127.0.0.1:8000/health
```

List collections:

```powershell
curl.exe http://127.0.0.1:8000/collections
```

Ingest (idempotent; skips unchanged PDFs):

```powershell
curl.exe -X POST "http://127.0.0.1:8000/collections/electronics/ingest"
```

Force reindex:

```powershell
curl.exe -X POST "http://127.0.0.1:8000/collections/electronics/ingest?force=true"
```

List indexed documents:

```powershell
curl.exe http://127.0.0.1:8000/collections/electronics/documents
```

Chat (grounded JSON):

```powershell
curl.exe -X POST http://127.0.0.1:8000/chat `
  -H "Content-Type: application/json" `
  -d "{\"collection_id\":\"electronics\",\"query\":\"Explain De Morgan's theorem\",\"top_k\":8}"
```

Streaming chat (Server-Sent Events):

```powershell
curl.exe -X POST http://127.0.0.1:8000/chat `
  -H "Content-Type: application/json" `
  -d "{\"collection_id\":\"electronics\",\"query\":\"test\",\"stream\":true}"
```

Upload PDFs and ingest:

```powershell
curl.exe -X POST http://127.0.0.1:8000/uploads/pdfs `
  -F "collection=electronics" `
  -F "force=false" `
  -F "files=@C:\path\to\notes.pdf;type=application/pdf"
```

The stream emits `token` events while the answer is generated, then a `final`
event containing the complete answer, citations, model, and collection.

## API testing

### Swagger UI

1. Start uvicorn (above).
2. Open http://127.0.0.1:8000/docs
3. Try **GET /health**, then **POST /collections/{id}/ingest**, then **POST /chat**.

### httpx (script)

```powershell
pip install httpx
python -c "
import httpx
base = 'http://127.0.0.1:8000'
print(httpx.get(base + '/health').json())
print(httpx.post(base + '/chat', json={'collection_id':'electronics','query':'What is a flip flop?'}).json())
"
```

### pytest (optional)

From repo root with server **not** required for import check:

```powershell
python -c "from app.main import app; print(app.title)"
```

Run with `PYTHONPATH=apps/api` or after `pip install -e apps/api`.

## Architecture

- **Routes** (`app/api/v1/`) — HTTP only; validation via Pydantic schemas.
- **Services** (`app/services/`) — orchestration; call `rag_core` pipelines.
- **Core** (`app/core/`) — config, DI, logging, exception handlers.
- **Schemas** (`app/schemas/`) — request/response models.

Blocking `rag-core` work runs in `asyncio.to_thread` so routes stay async-friendly for future SSE streaming.
