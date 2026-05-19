# Nexus RAG — Web Console (M4)

Premium Next.js frontend for the RAG Chatbot monorepo. Connects to the existing FastAPI layer in `apps/api` without duplicating RAG logic.

## Architecture

| Layer | Location | Role |
|-------|----------|------|
| **Routes** | `src/app/` | App Router pages: marketing landing + studio shell |
| **Components** | `src/components/` | UI primitives, layout, chat, citations, documents, upload |
| **Hooks** | `src/hooks/` | Data fetching and chat orchestration |
| **Services** | `src/lib/api/services/` | Typed wrappers around FastAPI endpoints |
| **State** | `src/stores/` | Zustand: app prefs + chat session |
| **BFF** | `src/app/api/files/` | Local PDF upload/delete (no FastAPI upload route yet) |

### Routing

- `/` — cinematic landing (no sidebar)
- `/dashboard`, `/chat`, `/documents`, `/upload`, `/settings` — studio layout with collapsible sidebar + command palette (`⌘K`)

### API integration

FastAPI (`NEXT_PUBLIC_API_URL`, default `http://127.0.0.1:8000`):

| Client | Endpoint |
|--------|----------|
| `health.ts` | `GET /health` |
| `collections.ts` | `GET /collections`, `POST /collections/{id}/ingest` |
| `documents.ts` | `GET /collections/{id}/documents` |
| `chat.ts` | `POST /chat` (streaming-ready hook; SSE reserved) |

BFF (Next.js, requires `RAG_ROOT`):

| Route | Action |
|-------|--------|
| `POST /api/files/upload` | Write PDF to `data/documents/{collection}/` |
| `DELETE /api/files/{collection}/{filename}` | Remove PDF from disk |

After upload, the UI calls FastAPI ingest to index new files.

## Setup

From repo root:

```powershell
cd apps\web
copy .env.local.example .env.local
npm install
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
RAG_ROOT=C:\Users\Admin\rag-chatbot
```

### Backend CORS

In repo root `.env`, allow the dev server:

```env
API_CORS_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]
```

Restart uvicorn after changing env.

### Start backend

```powershell
cd C:\Users\Admin\rag-chatbot
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --app-dir apps\api --host 127.0.0.1 --port 8000 --reload
```

Ensure Ollama is running and at least one collection is ingested (see `apps/api/README.md`).

### Start frontend

```powershell
cd apps\web
npm run dev
```

Open http://localhost:3000

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (port 3000) |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` / `Ctrl+K` | Command palette |
| `⌘\` / `Ctrl+\` | Toggle sidebar |
| `⌘⇧D/C/L/U/S` | Navigate dashboard / chat / library / upload / settings |

## Design stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- shadcn-style Radix primitives
- Framer Motion
- react-markdown + syntax highlighting
- Zustand (persisted app prefs)
