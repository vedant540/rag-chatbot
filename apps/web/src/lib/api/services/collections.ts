import { apiRequest } from "@/lib/api/client";
import type {
  CollectionsListResponse,
  IngestionStatusResponse,
} from "@/lib/api/types";

export function fetchCollections(signal?: AbortSignal) {
  return apiRequest<CollectionsListResponse>("/collections", { signal });
}

export function ingestCollection(
  collectionId: string,
  options?: { force?: boolean; signal?: AbortSignal },
) {
  return apiRequest<IngestionStatusResponse>(
    `/collections/${encodeURIComponent(collectionId)}/ingest`,
    {
      method: "POST",
      params: { force: options?.force ?? false },
      signal: options?.signal,
    },
  );
}
