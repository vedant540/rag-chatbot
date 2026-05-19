export interface HealthResponse {
  status: string;
  version: string;
  rag_root: string;
  llm_provider: string;
  llm_model: string;
  embedding_model: string;
}

export interface CollectionSummary {
  id: string;
  display_name: string;
  documents_dir: string;
  source: string;
  created_at: string | null;
}

export interface CollectionsListResponse {
  collections: CollectionSummary[];
  count: number;
}

export interface DocumentSummary {
  document_id: string;
  filename: string;
  source_path: string;
  content_hash: string;
  page_count: number;
  status: string;
  embedding_model: string;
  indexed_at: string | null;
  chunk_count: number;
}

export interface DocumentsListResponse {
  collection: string;
  documents: DocumentSummary[];
  count: number;
}

export type IngestionStatus = "completed" | "completed_with_errors" | "failed";

export interface IngestionStatusResponse {
  collection: string;
  status: IngestionStatus;
  documents_processed: number;
  documents_skipped: number;
  chunks_indexed: number;
  errors: string[];
  force: boolean;
}

export interface Citation {
  id: string;
  document_id: string;
  title: string;
  page: number;
  snippet: string;
  score: number;
  chroma_id: string;
}

export interface ChatRequest {
  collection_id: string;
  query: string;
  top_k?: number;
  stream?: boolean;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
  model: string;
  collection: string;
  grounded: boolean;
}

export type UploadFileStatus = "saved" | "error";
export type UploadStageStatus = "pending" | "running" | "completed" | "failed";

export interface UploadedFileResult {
  filename: string;
  original_name: string;
  size_bytes: number;
  status: UploadFileStatus;
  message: string | null;
}

export interface UploadStage {
  id: string;
  label: string;
  status: UploadStageStatus;
}

export interface UploadIngestResponse {
  collection: string;
  files: UploadedFileResult[];
  stages: UploadStage[];
  ingestion: IngestionStatusResponse | null;
}

export interface ApiErrorBody {
  error?: string;
  message?: string;
  details?: Record<string, unknown>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: ApiErrorBody,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
