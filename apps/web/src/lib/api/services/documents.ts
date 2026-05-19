import { apiRequest } from "@/lib/api/client";
import type { DocumentsListResponse } from "@/lib/api/types";

export function fetchDocuments(collectionId: string, signal?: AbortSignal) {
  return apiRequest<DocumentsListResponse>(
    `/collections/${encodeURIComponent(collectionId)}/documents`,
    { signal },
  );
}
