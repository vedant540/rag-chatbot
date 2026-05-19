# Legacy backend layout

`backend/rag.py` and `backend/test.py` are preserved for reference.

- **New CLI:** `scripts/legacy_rag_cli.py` (same behavior as the original script)
- **PDFs:** place files in `data/documents/{electronics,dsa,dbms}/` (preferred)
- **Old subject folders:** `backend/Electronics`, `backend/DSA`, `backend/DBMS` still work as fallbacks for the legacy CLI

Production ingestion uses `python -m rag_core.ingestion.cli` (see root README).
