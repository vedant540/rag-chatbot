# Architecture

See the implementation roadmap in the root [README.md](../README.md).

M0/M1 deliver:

- Monorepo layout under `rag-chatbot/`
- `packages/rag-core` — ingestion, persistent ChromaDB, citation metadata
- `data/documents/{collection}/` — PDF inputs
- `storage/chroma/` — vector persistence (gitignored)
- `storage/rag.db` — SQLite document registry (gitignored)

FastAPI (`apps/api`) and Next.js (`apps/web`) are planned for later milestones.
