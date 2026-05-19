"use client";

import { useCallback, useEffect, useState } from "react";

import {
  fetchCollections,
  ingestCollection,
} from "@/lib/api/services/collections";
import type { IngestionStatusResponse } from "@/lib/api/types";
import { useAppStore } from "@/stores/app-store";

export function useCollections() {
  const collections = useAppStore((s) => s.collections);
  const setCollections = useAppStore((s) => s.setCollections);
  const [loading, setLoading] = useState(collections.length === 0);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCollections();
      setCollections(data.collections);
      return data.collections;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load collections";
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, [setCollections]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const ingest = useCallback(
    async (collectionId: string, force = false) => {
      const result = await ingestCollection(collectionId, { force });
      await refresh();
      return result as IngestionStatusResponse;
    },
    [refresh],
  );

  return { collections, loading, error, refresh, ingest };
}
