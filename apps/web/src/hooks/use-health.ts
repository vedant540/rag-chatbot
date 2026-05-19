"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchHealth } from "@/lib/api/services/health";
import type { HealthResponse } from "@/lib/api/types";
import { useAppStore } from "@/stores/app-store";

export function useHealth(pollMs = 0) {
  const setHealth = useAppStore((s) => s.setHealth);
  const health = useAppStore((s) => s.health);
  const [loading, setLoading] = useState(!health);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHealth();
      setHealth(data);
      return data;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Health check failed";
      setError(msg);
      setHealth(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setHealth]);

  useEffect(() => {
    void refresh();
    if (!pollMs) return;
    const id = setInterval(() => void refresh(), pollMs);
    return () => clearInterval(id);
  }, [refresh, pollMs]);

  return { health, loading, error, refresh };
}

export type { HealthResponse };
