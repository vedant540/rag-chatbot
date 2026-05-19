"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchDocuments } from "@/lib/api/services/documents";
import type { DocumentSummary } from "@/lib/api/types";

export function useDocuments(collectionId: string | null) {
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!collectionId) {
      setDocuments([]);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDocuments(collectionId);
      setDocuments(data.documents);
      return data.documents;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load documents";
      setError(msg);
      setDocuments([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { documents, loading, error, refresh };
}
