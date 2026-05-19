import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CollectionSummary, HealthResponse } from "@/lib/api/types";
import { DEFAULT_TOP_K } from "@/lib/constants";

interface AppState {
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  activeCollection: string | null;
  topK: number;
  health: HealthResponse | null;
  collections: CollectionSummary[];
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
  setCommandOpen: (v: boolean) => void;
  setActiveCollection: (id: string | null) => void;
  setTopK: (k: number) => void;
  setHealth: (h: HealthResponse | null) => void;
  setCollections: (c: CollectionSummary[]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      commandOpen: false,
      activeCollection: null,
      topK: DEFAULT_TOP_K,
      health: null,
      collections: [],
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      setActiveCollection: (activeCollection) => set({ activeCollection }),
      setTopK: (topK) => set({ topK }),
      setHealth: (health) => set({ health }),
      setCollections: (collections) => {
        set((state) => {
          const next = { collections };
          if (!state.activeCollection && collections.length > 0) {
            return { ...next, activeCollection: collections[0].id };
          }
          return next;
        });
      },
    }),
    {
      name: "nexus-rag-app",
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        activeCollection: s.activeCollection,
        topK: s.topK,
      }),
    },
  ),
);
