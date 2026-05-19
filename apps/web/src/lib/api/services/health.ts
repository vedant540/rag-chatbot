import { apiRequest } from "@/lib/api/client";
import type { HealthResponse } from "@/lib/api/types";

export function fetchHealth(signal?: AbortSignal) {
  return apiRequest<HealthResponse>("/health", { signal });
}
